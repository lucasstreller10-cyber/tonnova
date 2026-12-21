// Trainingskalender: Jede Einheit hat ihren Wochentag. Einzelne Termine lassen sich verschieben (Feld sess am Tag)
const WD1 = 'MDMDFSS', wkOf = (d = today()) => Core.weekStart(d), planHas = (pl, id) => !!id && pl.days.some(d => d.id === id);
const calOf = pl => pl?.cal?.some(id => planHas(pl, id)) ? pl.cal.map(id => planHas(pl, id) ? id : null) : null;
const wdays = (p = prof(), pl = plan()) => { const c = calOf(pl); return c ? c.flatMap((id, i) => id ? [i] : []) : p.wd?.length ? [...p.wd].sort((a, b) => a - b) : Tag.week(pl?.week || p.days); };
// Grundplan nach Wochentag. Gibt es mehr Einheiten als Tage, laufen sie über die Wochen weiter
function baseId(date, p = prof(), pl = plan()) {
  if (!pl?.days?.length) return null; const c = calOf(pl), i = wdOf(date); if (c) return c[i]; const w = wdays(p, pl), pos = w.indexOf(i); if (pos < 0) return null;
  const n = pl.days.length, wk = Math.round(Core.diffDays(wkOf(pl.from || '2024-01-01'), wkOf(date)) / 7); return pl.days[((wk * w.length + pos) % n + n) % n].id;
}
// Einheiten so auf die Tage legen, dass genug Erholung dazwischen liegt
const placed = (pl, wd) => { const c = Train.arrange(pl.days, [...wd].sort((a, b) => a - b), exBy); return c ? { ...pl, cal: c } : pl; };
const calFix = (p = prof(), pl = plan()) => !!calOf(pl) || !!pl?.days.length && wdays(p, pl).length % pl.days.length === 0;
const sessOf = (date, pl) => { const s = day(date).sess, k = pl?.id + '/'; return s?.startsWith(k) ? s.slice(k.length) : null; };
function rawId(date, p = prof(), pl = plan()) { if (!pl?.days?.length || day(date).typ === 'frei') return null; const s = sessOf(date, pl); if (s === '-') return null; return planHas(pl, s) ? s : baseId(date, p, pl); }
const madeOn = date => workouts().filter(w => w.date === date && (!w.mob || w.dayId));
const madeWeek = (date, id, pl) => { const a = wkOf(date), b = Core.addDays(a, 6); return workouts().filter(w => w.date >= a && w.date <= b && w.planId === pl.id && w.dayId === id).length; };
const dueBefore = (date, id, p, pl) => { let n = 0; for (let d = wkOf(date); d < date; d = Core.addDays(d, 1)) if (rawId(d, p, pl) === id) n++; return n; };
// Was steht an diesem Tag an? Vorgezogene Einheiten fallen später in der Woche weg
function sched(date, p = prof(), pl = plan()) {
  let id = rawId(date, p, pl); if (!id) { if (!pl || day(date).typ !== 'train') return null; for (let i = 1; i < 15; i++) { const x = rawId(Core.addDays(date, i), p, pl); if (x) return pl.days.find(d => d.id === x); } return null; }
  if (date >= today() && madeWeek(date, id, pl) > dueBefore(date, id, p, pl)) return null; return pl.days.find(d => d.id === id);
}
function forecast(date, p = prof(), pl = plan()) {
  if (!pl?.days?.length) return null; const did = madeOn(date); if (did.length) return pl.days.find(d => did.some(w => w.dayId === d.id)) || (did.some(w => w.ex) ? { name: did[0].name } : { kind: 'cardio', name: did[0].name }); return date < today() ? null : sched(date, p, pl);
}
// Die nächste Einheit im Kalender, heute zuerst
function nextUp(pl = plan(), p = prof()) { if (!pl?.days?.length || !p) return null; for (let i = madeOn(today()).some(w => w.dayId) ? 1 : 0; i < 15; i++) { const d = Core.addDays(today(), i), x = sched(d, p, pl); if (x) return { x, d }; } return { x: pl.days[0], d: null }; }
const nextSess = pl => nextUp(pl)?.x || null;
const isMissed = (date, p = prof(), pl = plan()) => { if (!pl || date >= today()) return false; const id = rawId(date, p, pl); if (!id || madeOn(date).some(w => w.dayId)) return false; if (pl.calAt > date || (pl.from ? date < pl.from : !workouts().some(w => w.planId === pl.id && w.date < date))) return false; return madeWeek(date, id, pl) <= dueBefore(date, id, p, pl); };
const missed = () => { for (let i = 1; i <= wdOf(today()); i++) { const d = Core.addDays(today(), -i); if (isMissed(d)) return { x: plan().days.find(y => y.id === rawId(d)), d }; } return null; };
const whenOf = d => !d ? '' : d === today() ? 'Heute' : d === Core.addDays(today(), 1) ? 'Morgen' : dLong(d), atOf = d => prof().times?.[wdOf(d)] ? `um ${prof().times[wdOf(d)]} Uhr` : '';
const freeNear = (from, skip = []) => { for (let i = 1; i < 7; i++) { const d = Core.addDays(from, i); if (!skip.includes(d) && !sched(d) && !madeOn(d).length && day(d).typ !== 'frei') return d; } return null; };

// Verschieben und tauschen. Rückgabe: Satz für die Meldung und Rückweg
function moveSess(from, to) {
  const pl = plan(), a = rawId(from), b = sched(to)?.id, old = {}, put = (d, id, x = {}) => { if (!(d in old)) old[d] = D.days[d] ? clone(D.days[d]) : null; setDay(d, { sess: `${pl.id}/${id || '-'}`, ...(day(d).typ && { typ: null }), ...(d === today() && { alt: null, altWhy: null }), ...x }); };
  if (!a || from === to) return null; const n = id => pl.days.find(d => d.id === id).name; let msg = `${n(a)}: ${whenOf(to)}`; const free = b && from < today() ? freeNear(to) : null;
  put(to, a); if (b && from >= today()) { put(from, b); msg += `. ${n(b)} liegt dafür am ${WD[wdOf(from)]}`; } else { put(from, null); if (b && free) { put(free, b); msg += `. ${n(b)} rückt auf ${WD[wdOf(free)]}`; } else if (b) msg += `. ${n(b)} entfällt diese Woche`; }
  return { msg, undo: () => { for (const d in old) Store.put('days', d, old[d]); render(1); } };
}
const doMove = (f, t) => { const r = moveSess(f, t); closeSheet(); if (t >= today()) { S.cd = t; S.cw = wkOf(t); } render(1); r && toast(r.msg, r.undo); };
A.catchup = d => doMove(d.f, today());
A.skipsess = d => { const old = D.days[d.f] ? clone(D.days[d.f]) : null; setDay(d.f, { sess: `${plan().id}/-` }); render(1); toast(d.f < today() ? 'Abgehakt. Weiter geht es im Kalender.' : 'Der Tag ist frei', () => { Store.put('days', d.f, old); render(1); }); };
A.calmove = d => { const pl = plan(), x = pl.days.find(y => y.id === rawId(d.f)); if (!x) return; openSheet(`${x.name} verschieben`, `<p class="s">Liegt dort schon eine Einheit, tauschen die beiden den Platz.</p><div class="pick">${Array.from({ length: 14 }, (_, i) => Core.addDays(today(), i)).filter(t => t !== d.f && !madeOn(t).some(w => w.dayId)).map(t => { const y = sched(t); return `<button data-a="calto" data-f="${d.f}" data-t="${t}"><span style="display:grid;gap:2px"><span>${whenOf(t)}</span><small>${y ? esc(y.name) : 'Frei'}</small></span>${ic(y ? 'swap' : 'right')}</button>`; }).join('')}</div>`); };
A.calto = d => doMove(d.f, d.t);
A.calput = d => openSheet(`Einheit für ${whenOf(d.f)}`, `<div class="pick">${plan().days.map(x => `<button data-a="calput2" data-f="${d.f}" data-d="${x.id}"><span style="display:grid;gap:2px"><span>${esc(x.name)}</span><small>${dayLine(x)}</small></span>${ic('plus')}</button>`).join('')}</div>`);
A.calput2 = d => { const old = D.days[d.f] ? clone(D.days[d.f]) : null; setDay(d.f, { sess: `${plan().id}/${d.d}`, typ: null }); closeSheet(); render(1); toast('Im Kalender eingetragen', () => { Store.put('days', d.f, old); render(1); }); };

/* Ansicht */
function vCal() {
  const pl = plan(), m = S.cm, sel = S.cd || today(), a = S.cw || wkOf(), mid = m ? sel.slice(0, 8) + '01' : Core.addDays(a, 3), first = m ? wkOf(mid) : a, n = m ? Math.ceil((Core.diffDays(first, mid) + new Date(+mid.slice(0, 4), +mid.slice(5, 7), 0).getDate()) / 7) * 7 : 7;
  const cell = i => { const d = Core.addDays(first, i), did = madeOn(d).length, x = did ? null : d < today() ? null : sched(d), miss = !did && isMissed(d), ev = evd()?.d === d, w = did ? 'geschafft' : x ? x.name : miss ? 'offen geblieben' : 'frei'; return `<button data-a="calday" data-v="${d}" class="${did ? 'dn' : x ? 'pn' : miss ? 'ms' : ''} ${d === today() ? 'td' : ''} ${m && d.slice(0, 7) !== mid.slice(0, 7) ? 'ot' : ''}" aria-pressed="${d === sel}" aria-label="${dLong(d)}: ${esc(w)}${ev ? ', ' + esc(evd().n) : ''}"><b>${+d.slice(8)}</b><i>${did ? ic('check') : ev ? ic('heart') : x ? ic(x.kind === 'cardio' ? 'heart' : x.kind ? 'flex' : 'gym') : ''}</i></button>`; };
  return `<section class="panel tcal"><div class="hd"><button class="icb" data-a="calgo" data-n="-1" aria-label="Zurück">${ic('left')}</button><h2>${Core.parse(mid).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</h2><button class="icb" data-a="calgo" data-n="1" aria-label="Weiter">${ic('right')}</button></div><div class="cg">${[...WD1].map(l => `<span class="s">${l}</span>`).join('')}${Array.from({ length: n }, (_, i) => cell(i)).join('')}</div>${phaseAt(sel) && !prof().quiet ? `<p class="s"><span class="phd ${phaseAt(sel).t}" style="display:inline-block;margin-right:8px"></span>${PH[phaseAt(sel).t][0]} bis ${dShort(phaseAt(sel).to)}</p>` : ''}<div class="hd"><button class="t" data-a="calmode">${m ? 'Nur diese Woche' : 'Ganzer Monat'}</button>${pl ? '<button class="t" data-a="calset">Wochentage festlegen</button>' : ''}</div></section>${calDay(sel)}`;
}
function calDay(d) {
  const did = madeOn(d), x0 = did.length ? null : d < today() ? isMissed(d) ? plan().days.find(y => y.id === rawId(d)) : null : sched(d), t = d === today(), x = x0 && t ? todayVer(x0) : x0, ev = evd()?.d === d ? `<p><b>${esc(evd().n)}</b></p>` : '', run = D.main.active, rest = !did.length && !x;
  if (did.length) return `<section class="feat"><div><p class="s">${whenOf(d)}</p><h2>Geschafft</h2></div>${ev}<div class="list">${did.map(w => `<button class="row" data-a="winfo" data-id="${w.id}"><span class="g"><b>${esc(w.name)}</b></span><span class="s">${Math.max(1, Math.round((w.end - w.start) / 6e4))} Minuten</span>${ic('right')}</button>`).join('')}</div>${t ? '<button class="b l" data-a="startfree">Noch ein Training</button>' : ''}</section>`;
  if (rest) { const nx = t && nextUp(); return `<section class="feat"><div><p class="s">${whenOf(d)}</p><h2>${d < today() ? 'Kein Training' : 'Ruhetag'}</h2>${nx?.d ? `<p class="s">Weiter geht es ${whenOf(nx.d) === 'Morgen' ? 'morgen' : 'am ' + whenOf(nx.d)} mit ${esc(nx.x.name)}.</p>` : ''}</div>${ev}${d >= today() ? `<div class="btns">${nx?.d ? `<button class="b l" data-a="startday" data-d="${nx.x.id}">Heute vorziehen</button>` : ''}${plan() ? `<button class="b l" data-a="calput" data-f="${d}">Einheit eintragen</button>` : ''}</div>` : ''}</section>`; }
  const miss = d < today();
  return `<section class="feat"><div class="hd"><div><p class="s">${whenOf(d)} ${atOf(d)}${miss ? ', noch offen' : ''}</p><h2>${esc(x.name)}</h2><p class="s">${dayLine(x)}</p></div>${dayMark(x)}</div>${ev}${x.kind ? `<p>${x.kind === 'cardio' ? Train.CMODE[x.mode][2] : Train.ROUT[x.routine]?.[1] || ''}</p>` : `<div class="list">${x.ex.slice(0, 4).map(e => `<button class="row" data-a="exinfo" data-id="${e.id}"><span class="g">${exLine(e)}</span><span class="s n">${e.sets} × ${e.lo === e.hi ? e.lo : `${e.lo}–${e.hi}`}</span></button>`).join('')}</div>${x.ex.length > 4 ? `<button class="t" style="margin:-10px 0" data-a="dayinfo" data-d="${x.id}">${x.ex.length - 4} weitere Übungen</button>` : ''}`}
  ${miss ? `<button class="b go w" data-a="catchup" data-f="${d}">Heute nachholen</button>` : t ? `<button class="b go w" data-a="${run ? 'resume' : 'startday'}" data-d="${x.id}">${run ? 'Training fortsetzen' : x.kind ? 'Einheit starten' : 'Training starten'}</button>` : ''}<div class="btns">${miss ? '' : `<button class="b l" data-a="calmove" data-f="${d}">Verschieben</button>`}<button class="b l" data-a="skipsess" data-f="${d}">${miss ? 'Auslassen' : 'Freinehmen'}</button></div></section>`;
}
A.calday = d => { S.cd = d.v; if (!S.cm) S.cw = wkOf(d.v); render(1); };
A.calgo = d => { const n = +d.n; if (S.cm) { const c = S.cd || today(), x = new Date(+c.slice(0, 4), +c.slice(5, 7) - 1 + n, 1), f = `${x.getFullYear()}-${Core.pad(x.getMonth() + 1)}-01`; S.cd = f.slice(0, 7) === today().slice(0, 7) ? today() : f; S.cw = wkOf(S.cd); } else { S.cw = Core.addDays(S.cw || wkOf(), 7 * n); S.cd = S.cw === wkOf() ? today() : S.cw; } render(1); };
A.calmode = () => { S.cm = !S.cm; S.cw = wkOf(S.cd || today()); render(1); };
A.cal = () => { S.tab = 'training'; S.train = 'plan'; S.cd = today(); S.cw = wkOf(); render(); hash(); };

/* Einheiten fest auf Wochentage legen */
let CS = null;
A.calset = () => { const a = wkOf(); CS = { c: WD.map((_, i) => baseId(Core.addDays(a, i))), t: { ...(prof().times || {}) } }; drawCS(); };
function drawCS() {
  const pl = plan(), no = pl.days.filter(d => !CS.c.includes(d.id)), y = sheet.open ? sheet.scrollTop : 0; openSheet('Deine Trainingswoche', `<p class="s">Welche Einheit liegt an welchem Tag? Das gilt jede Woche.</p><div class="csl">${WD.map((w, i) => `<div><b aria-hidden="true">${w.slice(0, 2)}</b><select data-i="csd" data-n="${i}" aria-label="Einheit am ${w}"><option value="">Frei</option>${pl.days.map(d => `<option value="${d.id}" ${CS.c[i] === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>${CS.c[i] ? `<input type="time" data-i="cst" data-n="${i}" value="${CS.t[i] || ''}" aria-label="Uhrzeit am ${w}">` : '<span></span>'}</div>`).join('')}</div>${no.length ? `<p class="s">Noch nicht eingeplant: ${esc(und(no.map(d => d.name)))}</p>` : ''}<button class="t" data-a="csauto">Automatisch verteilen</button><div class="btns foot"><button class="b" data-a="cssave">Speichern</button></div>`); sheet.scrollTop = y;
}
I.csd = (d, el) => { CS.c[d.n] = el.value || null; drawCS(); }; I.cst = (d, el) => { el.value ? CS.t[d.n] = el.value : delete CS.t[d.n]; };
const calSave = (cal, p) => { const old = [clone(plans()), clone(prof())], ps = clone(old[0]), x = ps.list.find(y => y.id === plan().id); if (cal) { x.cal = cal; x.week = cal.filter(Boolean).length; } else { delete x.cal; if (x.auto) x.week = Math.min(7, x.days.length); else delete x.week; } x.calAt = today(); Store.put('main', 'plans', ps); saveProfile(p); S.cd = today(); S.cw = wkOf(); closeSheet(); render(1); const au = mplan()?.kind === 'auto' && !prof().quiet; toast(au ? 'Kalender gespeichert. Essensplan anpassen?' : 'Kalender gespeichert', au ? () => A.preroll() : () => { Store.put('main', 'plans', old[0]); Store.put('main', 'profile', old[1]); render(1); }, au ? 'Ja' : 'Rückgängig'); };
A.cssave = () => { if (!CS.c.some(Boolean)) return toast('Mindestens ein Trainingstag bleibt.'); calSave(CS.c, { wd: CS.c.flatMap((x, i) => x ? [i] : []), times: Object.fromEntries(Object.entries(CS.t).filter(([i]) => CS.c[i])) }); };
A.csauto = () => { const pl = plan(), n = Math.min(7, pl.days.length), wd = wdays().length === n ? wdays() : Tag.week(n), c = placed(pl, wd).cal; calSave(c || null, { wd: c ? wd : null }); };
