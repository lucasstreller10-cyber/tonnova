// Der abgestimmte Tag: Tagesziele nach Belastung, Training umbauen, Kühlschrank, zwei Teller. Ohne Oberfläche (in Node testbar)
const Tag = (() => {
  const DEF = { 1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
  const week = n => DEF[Math.max(1, Math.min(7, n || 3))];
  const load = d => !d ? 0 : d.kind === 'mob' ? .2 : d.kind === 'cardio' ? .8 : /bein|unterk|ganzk/i.test(d.name) ? 1.4 : 1;
  // Kohlenhydrate wandern von Ruhetagen zu Trainingstagen, der Wochenschnitt bleibt gleich
  function targets(t, l, avg) { const lim = Math.max(-t.kcal * .1, Math.min(t.kcal * .1, t.kcal * .07 * (l - avg))), c = Math.max(50, Math.round((t.c + lim / 4) / 5) * 5), k = Math.max(t.bmr || 0, t.kcal + (c - t.c) * 4); return { ...t, c: Math.round(t.c + (k - t.kcal) / 4), kcal: Math.round(k), dc: Math.round((k - t.kcal) / 4) }; }
  const EQS = { voll: ['kh', 'ka', 'kg'], kh: ['kh', 'kg'], kg: ['kg'] }, BAR = new Set(['pullup', 'chinup', 'invrow', 'dips']);
  const secs = ex => ex.reduce((a, e) => a + e.sets * (40 + e.rest), 0);
  // o: min, eq ('' | voll | kh | kg), sore[], light. base: Ausstattung aus dem Profil
  function adapt(d, o, list, base = 'gym') {
    if (d.kind) return { ...d, ...(o.min ? { min: Math.min(d.min || 30, o.min) } : {}) };
    const allow = (a => a && base !== 'gym' ? a.filter(x => EQS[base].includes(x)) : a)(EQS[o.eq] || (base === 'gym' ? null : EQS[base])), sore = new Set(o.sore || []), by = id => list.find(e => e.id === id), fits = e => (!allow || allow.includes(e.eq)) && !(o.eq === 'kg' && BAR.has(e.id)), ex = [], used = new Set(d.ex.filter(e => by(e.id) && fits(by(e.id)) && !sore.has(by(e.id).m)).map(e => e.id)), swaps = [];
    const make = (e, x) => ({ ...e, id: x.id, ...(x.eq === 'kg' && !x.inc ? (([lo, hi]) => ({ lo, hi }))(Train.BW[x.id] || [8, 15]) : e.lo > 15 ? { lo: 10, hi: 15 } : {}) });
    for (const e of d.ex) {
      const x = by(e.id); if (!x || sore.has(x.m)) continue; let n = { ...e };
      if (!fits(x)) { const c = list.filter(y => y.m === x.m && !y.own && fits(y) && !used.has(y.id)).sort((a, b) => Math.abs((a.sec?.length || 0) - (x.sec?.length || 0)) - Math.abs((b.sec?.length || 0) - (x.sec?.length || 0)))[0]; if (!c) continue; n = make(e, c); used.add(c.id); swaps.push([x.id, c.id]); }
      if (x.sec?.some(m => sore.has(m)) || o.light) n.sets = Math.max(1, n.sets - 1); ex.push(n);
    }
    for (const m of ['quad', 'brust', 'ruecken', 'hams', 'schulter', 'glutes', 'bauch']) { if (ex.length >= 3) break; if (sore.has(m) || ex.some(e => by(e.id).m === m)) continue; const c = list.find(y => y.m === m && !y.own && fits(y) && !used.has(y.id) && !['pullup', 'decpush', 'deadlift'].includes(y.id)); if (c) { used.add(c.id); ex.push(make({ sets: 3, lo: 8, hi: 12, rest: 90 }, c)); } }
    let warm = d.warm || 0;
    if (o.min) { if (o.min <= 30) warm = 0; const b = (o.min - warm) * 60, cap = o.min <= 20 ? 45 : o.min <= 30 ? 60 : 90; for (const e of ex) e.rest = Math.min(e.rest, cap); while (secs(ex) > b && ex.some(e => e.sets > 2)) ex.reduce((a, c) => c.sets >= a.sets ? c : a).sets--; while (secs(ex) > b && ex.length > 2) ex.pop(); }
    const out = { ...d, ex, swaps }; warm ? out.warm = warm : delete out.warm; return out;
  }
  // Muskeln, die gestern viel gearbeitet haben und heute wieder die Hauptarbeit machen würden
  function tired(d, sets, by) { if (!d || d.kind) return []; const n = {}; for (const e of d.ex) { const m = by(e.id)?.m; if (m) n[m] = (n[m] || 0) + e.sets; } return Object.keys(n).filter(m => n[m] >= 3 && (sets[m] || 0) >= 6); }

  // Echter Verbrauch aus gegessenen Kalorien und Gewichtstrend (rund 7.700 kcal je Kilogramm)
  function need(days, now, t, trend, addDays, sum) {
    const from = addDays(now, -28), ks = Object.keys(days).filter(k => k >= from && k < now).sort(), eat = ks.map(k => sum(days[k].food || []).k).filter(k => k > t.bmr * .6), w = ks.filter(k => days[k].kg).map(k => ({ date: k, kg: days[k].kg })), span = w.length > 1 ? Math.round((Date.parse(w.at(-1).date) - Date.parse(w[0].date)) / 864e5) : 0, miss = { food: Math.max(0, 14 - eat.length), kg: Math.max(0, 6 - w.length), span: Math.max(0, 14 - span) };
    if (miss.food || miss.kg || miss.span) return { miss }; const tr = trend(w); if (tr == null) return { miss }; const raw = eat.reduce((a, b) => a + b) / eat.length - tr * 1100, form = t.form || t.tdee, trust = Math.min(.9, .5 + (eat.length - 14) * .03), v = Math.round(Math.max(form * .75, Math.min(form * 1.3, form + (raw - form) * trust)) / 10) * 10; return { v, eat: Math.round(eat.reduce((a, b) => a + b) / eat.length), tr, n: eat.length };
  }
  // Uhrzeiten für Mahlzeiten rund ums Training. at und dur in Minuten, snack: gibt es einen
  function timing(at, dur, snack = true) {
    const base = [480, 750, 1140, 960]; if (at == null) return { t: base, around: [] }; const end = at + dur, t = [...base];
    if (at < 600) { t[0] = end + 30; if (snack) { t[1] = Math.max(750, t[0] + 180); t[3] = 960; } return { t: [t[0], Math.max(750, t[0] + 180), 1140, 960], around: [0, 1], post: 0 }; }
    if (at < 870) { t[0] = Math.min(480, at - 150); t[1] = Math.max(750, end + 30); t[3] = Math.max(960, t[1] + 150); t[2] = Math.max(1140, t[3] + 150); return { t, around: [0, 1], pre: 0, post: 1 }; }
    const late = end + 30 > 1290; if (late) { t[2] = at - 150; t[3] = end + 20; t[1] = Math.min(750, t[2] - 240); return { t, around: [2, 3], pre: 2, post: 3 }; }
    t[1] = Math.min(750, at - 180); t[3] = snack ? Math.max(t[1] + 90, at - 60) : 960; t[2] = Math.max(1110, end + 30); return { t, around: snack ? [2, 3] : [1, 2], pre: snack ? 3 : 1, post: 2 };
  }
  // Aufbauwochen und danach eine leichte Woche. n: abgeschlossene Trainingswochen mit diesem Plan
  const phase = (n, lvl) => { const len = lvl === 1 ? 8 : 4, i = n % len; return { i: i + 1, len, light: i === len - 1 }; };

  const PANTRY = new Set(['olivenoel', 'rapsoel', 'leinoel', 'senf', 'sojasauce', 'tamari', 'honig', 'ahornsirup']);
  // Rezepte nach dem sortieren, was noch fehlt. Ein vorhandener Ersatz zählt als da.
  function fridge(recipes, have, swap) {
    return recipes.map(r => { const ids = r.ing.filter(i => Array.isArray(i) && !PANTRY.has(i[0])).map(i => i[0]), subs = [], miss = ids.filter(id => { if (have.has(id)) return false; const s = (swap[id] || '').split(' ').find(x => x && x !== '-' && (have.has(x) || PANTRY.has(x))); if (s) { subs.push([id, s]); return false; } return true; }); return { r, miss, subs, hit: ids.length - miss.length, n: ids.length }; })
      .filter(x => x.n && x.hit && x.miss.length <= 3 && x.hit / x.n >= .4).sort((a, b) => a.miss.length - b.miss.length || b.hit / b.n - a.hit / a.n || b.hit - a.hit);
  }
  const plates = (qa, qb, total) => { const a = Math.round(qa / (qa + qb) * 100); return { a, b: 100 - a, ga: Math.round(total * qa / (qa + qb) / 5) * 5, gb: Math.round(total * qb / (qa + qb) / 5) * 5 }; };
  // Prüfziffer von EAN-8, UPC-A und EAN-13
  const ean = s => { s = String(s).replace(/\D/g, ''); if (s.length === 12) s = '0' + s; if (![8, 13].includes(s.length)) return null; const c = [...s].reverse().reduce((a, x, i) => a + x * (i % 2 ? 3 : 1), 0); return c % 10 ? null : s; };
  return { week, load, targets, adapt, tired, need, timing, phase, fridge, plates, ean, EQS };
})();
