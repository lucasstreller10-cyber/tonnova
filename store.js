// Speicher: privat je Person in der Datenbank der App, sonst auf diesem Gerät
const Store = (() => {
  const KINDS = ['main', 'workouts', 'days', 'foods', 'recipes'], LS = 'eisenzeit:v1', FLAG = 'eisenzeit:db';
  const data = Object.fromEntries(KINDS.map(k => [k, {}]));
  let mode = 'laden', db = null, base = '', onChange = () => {}, saved = null;
  const wait = new Map(), inflight = new Map(), timers = new Map(), ready = new Set();
  const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
  const phone = () => window.TonnovaNative, persist = () => phone() ? (phone().disk.save(data), true) : ls.set(LS, data);
  const col = k => db.collection(k === 'main' ? base : `${base}/lists/${k}`);

  async function flush(key) {
    if (inflight.has(key) || !wait.has(key)) return;
    const job = wait.get(key); wait.delete(key); inflight.set(key, job);
    try {
      const ref = col(job.kind).doc(job.id);
      job.val === null ? await ref.delete() : await ref.set(clone(job.val));
    } catch (e) {
      if (!wait.has(key) && (e?.code === 'unavailable' || e?.code === 'resource_exhausted') && (job.n = (job.n || 0) + 1) < 6) { wait.set(key, job); setTimeout(() => flush(key), 1500 * job.n); }
      else { ls.set(LS, data); toast(e?.code === 'quota_exceeded' ? 'Der Speicher ist voll. Lösche alte Einträge.' : 'Speichern hat nicht geklappt. Der Eintrag bleibt auf diesem Gerät.'); }
    }
    inflight.delete(key); if (wait.has(key) && !wait.get(key).n) flush(key);
  }
  function put(kind, id, val, delay = 250) {
    if (val === null) delete data[kind][id]; else data[kind][id] = val;
    if (mode === 'db') { const key = kind + '/' + id; wait.set(key, { kind, id, val }); clearTimeout(timers.get(key)); timers.set(key, setTimeout(() => flush(key), delay)); }
    else if (mode === 'lokal') { (phone() || window.TonnovaWeb)?.account?.sync.mark(kind, id); if (!persist()) toast('Dieses Gerät erlaubt kein Speichern. Sichere deine Daten über das Profil.'); }
  }
  const flushAll = () => { for (const k of wait.keys()) flush(k); };
  addEventListener('pagehide', flushAll); document.addEventListener('visibilitychange', () => document.hidden && flushAll());

  async function local() { const d = phone() ? await phone().disk.load() : ls.get(LS); mode = 'lokal'; for (const k of KINDS) data[k] = d?.[k] || {}; onChange('bereit'); }
  async function init(cb) {
    onChange = cb;
    if (!window.claude?.use) return local();
    const slow = setTimeout(() => ready.size < KINDS.length && onChange('langsam'), 10000);
    let u = null; try { [db, u] = await Promise.all([claude.use('db'), claude.use('user')]); } catch { db = null; }
    const id = db && u ? await u.id().catch(() => null) : null;
    if (!db || !id) { clearTimeout(slow); return ls.get(FLAG) ? onChange('weg') : local(); }
    base = 'data/users/' + id; const wasDemo = mode === 'demo';
    if (!wasDemo) mode = 'db';
    for (const k of KINDS) col(k).onSnapshot(s => {
      const next = {}; for (const d of s.docs) next[d.id] = clone(d.data());
      for (const m of [inflight, wait]) for (const j of m.values()) if (j.kind === k) { if (j.val === null) delete next[j.id]; else next[j.id] = j.val; }
      const into = mode === 'demo' ? saved : data, same = JSON.stringify(into[k]) === JSON.stringify(next);
      into[k] = next;
      if (!s.metadata.fromCache && !ready.has(k)) { ready.add(k); if (ready.size === KINDS.length) { clearTimeout(slow); ls.set(FLAG, 1); if (mode !== 'demo') onChange('bereit'); return; } }
      if (ready.size === KINDS.length && !same && mode !== 'demo') onChange('neu');
    }, () => { clearTimeout(slow); if (ready.size < KINDS.length && mode !== 'demo') onChange('weg'); });
  }
  // Vom Konto übernommene oder entfernte Einträge
  function absorb(list) { const into = mode === 'demo' ? saved : data; for (const { kind, id, data: v } of list) if (into[kind]) { if (v === null) delete into[kind][id]; else into[kind][id] = v; } if (mode !== 'demo') { persist(); onChange('neu'); } }
  function clear() { const into = mode === 'demo' ? saved : data; for (const k of KINDS) into[k] = {}; if (mode !== 'demo') { persist(); phone()?.disk.flush(); onChange('leer'); } }
  let prev = 'lokal';
  function demo(on) {
    if (on && mode !== 'demo') { flushAll(); phone()?.disk.flush(); saved = Object.fromEntries(KINDS.map(k => [k, data[k]])); prev = mode === 'laden' ? (db ? 'db' : 'lokal') : mode; mode = 'demo'; Object.assign(data, makeDemo()); }
    if (!on && mode === 'demo') { mode = prev; Object.assign(data, saved); saved = null; }
  }
  const ok = () => mode !== 'db' || ready.size === KINDS.length;
  return { data, put, init, local, demo, absorb, clear, flushAll, ls, ready: ok, get mode() { return mode; }, all: k => Object.values(data[k]) };
})();
