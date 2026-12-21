// Ein Tag, ein Plan: Schlaf, Training und Essen reagieren aufeinander. Dazu „Heute ist alles anders“
const wdays = (p = prof(), pl = plan()) => p.wd?.length ? p.wd : Tag.week(pl?.week || p.days);
const flexCan = (p = prof(), o = D.main.diet) => !p.quiet && !p.noCut && !p.lowP && !o?.co?.includes('dm2'), flexOn = (p = prof(), pl = plan(), o = D.main.diet) => !!pl?.days?.length && p.flex !== false && flexCan(p, o);
const avgLoad = (p, pl) => pl.days.reduce((a, d) => a + Tag.load(d), 0) / pl.days.length * wdays(p, pl).length / 7;
// Welche Einheit fällt auf welchen Tag? Ab heute laufen die Plantage reihum
function forecast(date, p = prof(), pl = plan()) {
  if (!pl?.days?.length) return null; const now = today(), did = workouts().filter(w => w.date === date && (!w.mob || w.dayId)), typ = day(date).typ, on = d => wdays(p, pl).includes(wdOf(d));
  if (did.length) return pl.days.find(d => did.some(w => w.dayId === d.id)) || (did.some(w => w.ex) ? { name: did[0].name } : { kind: 'cardio', name: did[0].name }); if (date < now || typ === 'frei' || (!typ && !on(date))) return null;
  const nx = Core.nextDay(pl, workouts()); let i = Math.max(0, pl.days.findIndex(d => d.id === nx?.id)); if (date > now) { const t0 = workouts().some(w => w.date === now && w.dayId) || day(now).typ === 'frei' || (!day(now).typ && !on(now)); if (!t0) i++; for (let d = Core.addDays(now, 1); d < date; d = Core.addDays(d, 1)) if (on(d)) i++; } return pl.days[i % pl.days.length];
}
const dayT = (date = today()) => { const t = goalT(), pl = plan(); return flexOn() ? Tag.targets(t, Tag.load(forecast(date)), avgLoad(prof(), pl)) : t; };
// Ziele für Montag bis Sonntag, jeweils das nächste Mal ab heute
const weekT = (t = goalT(), p = prof(), pl = plan(), o = D.main.diet) => WD.map((_, i) => { if (!flexOn(p, pl, o)) return t; const d = Core.addDays(today(), (i - wdOf(today()) + 7) % 7); return Tag.targets(t, Tag.load(forecast(d, p, pl)), avgLoad(p, pl)); });
const flexWord = (date = today()) => { if (!flexOn()) return ''; const t = dayT(date), f = forecast(date), a = Math.abs(t.dc); return `${!f ? 'Ruhetag' : f.kind === 'mob' ? 'Mobility-Tag' : f.kind ? 'Cardio-Tag' : Tag.load(f) > 1 ? 'Beine sind dran' : 'Trainingstag'}${a >= 5 ? `: ${a} g Kohlenhydrate ${t.dc > 0 ? 'mehr' : 'weniger'}` : ''}`; };

// Heutige Fassung einer Einheit: von Hand umgebaut, sonst nach kurzer Nacht leichter
const lightNow = () => { const d = day(today()); return d.light ?? (d.sleep > 0 && d.sleep < 360); };
function todayVer(x) { const a = day(today()).alt; if (a && a.id === x.id) return a; return lightNow() && !x.kind ? { ...clone(x), ex: x.ex.map(e => ({ ...e, sets: Math.max(1, e.sets - 1) })) } : x; }
function coachCard() {
  if (D.main.active || !plan() || Store.mode === 'laden') return ''; const p = prof(), d = day(today()), did = workouts().some(w => w.date === today() && w.dayId), f = forecast(today()), nx = Core.nextDay(plan(), workouts()), rows = [], row = (i, b, s, a = '') => rows.push(`<div class="cr">${ic(i)}<div><b>${b}</b><span class="s">${s}</span>${a}</div></div>`), btn = (a, l, x = '') => `<button class="t" data-a="${a}" ${x}>${l}</button>`;
  if (!did) {
    if (d.alt && nx && d.alt.id === nx.id) row('swap', 'Dein Training ist für heute umgebaut', esc(d.altWhy || ''), btn('altoff', 'Original nehmen'));
    else if (f && !f.kind && lightNow()) row('moon', 'Heute ein Satz weniger je Übung', d.sleep ? `Du hast nur ${Core.fmtMin(d.sleep)} geschlafen. So bleibt die Technik sauber und du erholst dich besser.` : 'Du hast heute leichter gewählt.', btn('lightset', 'Normal trainieren', 'data-v="0"'));
    else if (f && !f.kind) { const y = Core.addDays(today(), -1), t = Tag.tired(nx, Core.muscleSets(strength(), y, y, exBy), exBy); if (t.length) row('gym', `${und(t.map(m => MUSCLES[m]))} hatten gestern viel zu tun`, 'Ein Tag Pause für diese Muskeln bringt dir mehr als noch eine Einheit.', btn('anders', 'Training umbauen', `data-m="${t.join(' ')}"`)); }
  }
  if (flexOn()) { const t = dayT(), w = flexWord(), mp = mplan(), sum = mp ? Meal.daySum(mp.days[wdOf(today())], recBy, foodBy).k : 0, off = mp?.kind === 'auto' && !planOff(mp) && !(d.food || []).length && sum && Math.abs(sum - t.kcal) > t.kcal * .06; row('food', w, `${!f ? 'Ohne Training brauchst du weniger schnelle Energie.' : t.dc > 0 ? 'Damit hast du Energie für die Einheit und füllst danach die Speicher auf.' : 'Die Einheit braucht wenig Energie.'} Ziel heute: ${nf(t.kcal, 0)} kcal. Im Wochenschnitt bleibt dein Ziel gleich.`, off ? btn('foodfit', 'Essen von heute anpassen') : ''); }
  if (!rows.length && !nx) return '';
  return `<section><div class="hd"><h2>Dein Tag, abgestimmt</h2><button class="t" data-a="tagset">Einstellen</button></div><div class="panel coach">${rows.join('')}<button class="b l" data-a="anders">Heute ist alles anders</button></div></section>`;
}
A.lightset = d => { setDay(today(), { light: d.v === '1' }); render(1); };
A.altoff = () => { setDay(today(), { alt: null, altWhy: null, typ: null }); render(1); toast('Es gilt wieder dein Plan'); };
// Änderungen am Essen von heute gelten nur heute, danach kommt der Wochenplan zurück
function tmpDay(items) { const p = clone(mplan()), i = wdOf(today()); if (p.tmp?.date !== today()) p.tmp = { date: today(), d: i, old: clone(p.days[i]) }; p.days[i] = items; savePlan(p); }
function untmp() { const p = mplan(); if (p?.tmp && p.tmp.date !== today()) { const n = clone(p); n.days[n.tmp.d] = n.tmp.old; delete n.tmp; savePlan(n); } }
const fitToday = () => { const p = mplan(); if (p) tmpDay(Meal.rescale([p.days[wdOf(today())]], dayT(), env())[0]); };
A.foodfit = () => { const old = clone(mplan()); fitToday(); undoPlan('Mengen für heute angepasst', old); };

A.tagset = () => { const p = prof(), can = flexCan(); openSheet('Tag abstimmen', `<div class="lab">An welchen Tagen trainierst du meistens?<div class="pick h">${WD.map((w, i) => `<button data-a="wdtog" data-v="${i}" aria-pressed="${wdays().includes(i)}" aria-label="${w}">${w.slice(0, 2)}</button>`).join('')}</div></div><p class="s">Deine Einheiten laufen reihum. Verschiebst du ein Training, rückt der Plan mit.</p>
  <label class="sw">Kohlenhydrate an Training und Ruhe anpassen<input type="checkbox" data-i="flex" ${can && p.flex !== false ? 'checked' : ''} ${can ? '' : 'disabled'}></label><p class="s">${can ? 'An Trainingstagen etwas mehr, an Ruhetagen etwas weniger. Eiweiß, Fett und der Wochenschnitt bleiben gleich.' : 'Bei deinen Angaben hält Tonnova die Tagesziele bewusst gleichmäßig.'}</p><button class="b w" data-a="sheetclose">Fertig</button>`); };
A.wdtog = (d, b) => { const s = new Set(wdays()), v = +d.v; s.has(v) ? s.delete(v) : s.add(v); if (!s.size) return toast('Mindestens ein Tag bleibt.'); saveProfile({ wd: [...s].sort() }); b.setAttribute('aria-pressed', s.has(v)); render(1); };
I.flex = (_, el) => { saveProfile({ flex: el.checked }); render(1); };

/* Heute ist alles anders */
let HX = null;
const hchip = (k, l, multi) => `<div class="chips wrapc">${l.map(([v, n]) => `<button class="chip" data-a="hset" data-k="${k}" data-v="${v}" ${multi ? 'data-m="1"' : ''} aria-pressed="${multi ? HX[k].includes(v) : HX[k] === v}">${n}</button>`).join('')}</div>`;
A.anders = d => { HX = { min: 0, eq: '', sore: d.m ? d.m.split(' ') : [], cook: '', what: 'train' }; drawHX(); };
function drawHX() {
  const tr = HX.what === 'train'; openSheet('Heute ist alles anders', `<div class="lab">Was geht heute?${hchip('what', [['train', 'Training, aber anders'], ['frei', 'Kein Training'], ['krank', 'Ich bin krank']])}</div>
  ${tr ? `<div class="lab">Wie viel Zeit hast du?${hchip('min', [[0, 'Wie geplant'], [20, '20 Min.'], [30, '30 Min.'], [45, '45 Min.']])}</div><div class="lab">Wo trainierst du?${hchip('eq', [['', 'Wie immer'], ['voll', 'Studio ist voll'], ['kh', 'Nur Kurzhanteln'], ['kg', 'Hotel, ohne Geräte']])}</div><div class="lab">Muskelkater${hchip('sore', Object.entries(MUSCLES), 1)}</div>` : HX.what === 'krank' ? '<p>Dann ist Pause das beste Training. Bei Fieber gar nicht trainieren und erst wieder leicht einsteigen, wenn du dich gesund fühlst. Geht es dir schlecht oder wird es nicht besser, frag in deiner Praxis nach.</p>' : ''}
  ${mplan() && !prof().quiet ? `<div class="lab">Und das Essen?${hchip('cook', [['', 'Wie geplant'], ['schnell', 'Höchstens 10 Minuten in der Küche']])}</div>` : ''}<div class="btns foot"><button class="b" data-a="hgo">Tag umbauen</button></div>`);
}
A.hset = d => { const v = d.k === 'min' ? +d.v : d.v; if (d.m) { const l = HX[d.k], i = l.indexOf(v); i < 0 ? l.push(v) : l.splice(i, 1); } else HX[d.k] = v; const y = sheet.scrollTop; drawHX(); sheet.scrollTop = y; };
A.hgo = () => {
  const old = [clone(day(today())), clone(mplan())], tr = HX.what === 'train', nx = plan() && Core.nextDay(plan(), workouts()); let msg = 'Dein Tag ist umgebaut';
  if (tr && (HX.min || HX.eq || HX.sore.length)) {
    if (!nx) return toast('Dafür brauchst du zuerst einen Trainingsplan.'); const a = Tag.adapt(clone(nx), { ...HX, light: lightNow() }, allEx(), prof().eq); if (!a.kind && !a.ex.length) return toast('Damit bleibt keine Übung übrig. Nimm heute lieber frei.'); delete a.swaps;
    setDay(today(), { typ: 'train', alt: a, altWhy: [HX.min && `${HX.min} Minuten`, { voll: 'ohne Maschinen und Langhantel', kh: 'nur Kurzhanteln', kg: 'ohne Geräte' }[HX.eq], HX.sore.length && `schont ${und(HX.sore.map(m => MUSCLES[m]))}`].filter(Boolean).join(', ') });
  } else setDay(today(), { typ: tr ? 'train' : 'frei', alt: null, altWhy: null });
  if (!tr) msg = HX.what === 'krank' ? 'Heute ist Pause. Gute Besserung!' : 'Heute ist frei. Dein Training rückt einfach weiter.';
  if (mplan() && !prof().quiet) { if (HX.cook) quickMeals(); if (mplan().kind === 'auto' && flexOn() && HX.what !== 'krank') fitToday(); }
  closeSheet(); render(1); toast(msg, () => { Store.put('days', today(), old[0]); if (old[1]) savePlan(old[1]); render(1); });
};
function quickMeals() { const w = wdOf(today()), eaten = (day(today()).food || []).map(e => e.meal), items = clone(mplan().days[w]), used = new Set(); items.forEach((l, s) => { if (eaten.includes(s) || !l.length) return; const cur = l[0].r && recBy(l[0].r); if (cur?.min <= 10) return used.add(cur.id); const c = Meal.alternatives({ ...pDiet(), min: 0 }, dayT(), { days: mplan().days.map((d, i) => i === w ? items : d) }, w, s, env()).find(x => x.r.min <= 10 && !used.has(x.id)) || allRec().filter(r => r.ok !== false && r.min <= 10 && !used.has(r.id) && rate(r.id) >= 0).map(r => ({ id: r.id, q: Meal.fitQ(dietO(), dayT(), r, recSum(r).k, s) }))[0]; if (c) { used.add(c.id); items[s] = [{ r: c.id, q: c.q }]; } }); tmpDay(items); }
