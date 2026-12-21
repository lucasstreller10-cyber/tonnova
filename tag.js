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
const weekT = (t = goalT(), p = prof(), pl = plan(), o = D.main.diet) => WD.map((_, i) => { if (!flexOn(p, pl, o)) return t; const d = Core.addDays(today(), (i - wdOf(today()) + 7) % 7); const f = forecast(d, p, pl), T = Tag.targets(t, Tag.load(f), avgLoad(p, pl)), at = f && f.kind !== 'mob' ? minOf(p.times?.[i]) : null; if (at != null) { const m = Tag.timing(at, f.ex ? liftMin(f) || 60 : 60, o?.snack !== false); T.peri = { ...m, want: m.around.length > 1 ? .55 : .4 }; } return T; });
const minOf = s => /^\d\d:\d\d$/.test(s || '') ? +s.slice(0, 2) * 60 + +s.slice(3) : null, clockOf = m => `${Core.pad(Math.floor(m / 60) % 24)}:${Core.pad(m % 60)}`;
// Wochen in Folge steigern, dann eine leichte Woche. Nur bei Plänen, die Tonnova erstellt hat
function phaseNow() { const pl = plan(); if (!pl?.auto || prof().phase === false) return null; const wk = Core.weekStart(today()); return Tag.phase(new Set(strength().filter(w => w.planId === pl.id && w.date < wk).map(w => Core.weekStart(w.date))).size, pl.lvl || 2); }
const deload = () => !!phaseNow()?.light && day(today()).light !== false;
const flexWord = (date = today()) => { if (!flexOn()) return ''; const t = dayT(date), f = forecast(date), a = Math.abs(t.dc); return `${!f ? 'Ruhetag' : f.kind === 'mob' ? 'Mobility-Tag' : f.kind ? 'Cardio-Tag' : Tag.load(f) > 1 ? 'Beine sind dran' : 'Trainingstag'}${a >= 5 ? `: ${a} g Kohlenhydrate ${t.dc > 0 ? 'mehr' : 'weniger'}` : ''}`; };

// Heutige Fassung einer Einheit: von Hand umgebaut, sonst nach kurzer Nacht leichter
const lightNow = () => { const d = day(today()); return d.light ?? (d.sleep > 0 && d.sleep < 360); };
function todayVer(x) { const a = day(today()).alt; if (a && a.id === x.id) return a; if (!x.kind && deload()) return { ...clone(x), ex: x.ex.map(e => ({ ...e, sets: Math.max(1, Math.ceil(e.sets * .6)) })) }; return lightNow() && !x.kind ? { ...clone(x), ex: x.ex.map(e => ({ ...e, sets: Math.max(1, e.sets - 1) })) } : x; }
function coachCard() {
  if (D.main.active || !plan() || Store.mode === 'laden') return ''; const p = prof(), d = day(today()), did = workouts().some(w => w.date === today() && w.dayId), f = forecast(today()), nx = Core.nextDay(plan(), workouts()), rows = [], row = (i, b, s, a = '') => rows.push(`<div class="cr">${ic(i)}<div><b>${b}</b><span class="s">${s}</span>${a}</div></div>`), btn = (a, l, x = '') => `<button class="t" data-a="${a}" ${x}>${l}</button>`;
  if (!did) {
    if (d.alt && nx && d.alt.id === nx.id) row('swap', 'Dein Training ist für heute umgebaut', esc(d.altWhy || ''), btn('altoff', 'Original nehmen'));
    else if (nx && !nx.kind && deload()) row('gym', 'Leichte Woche', `Nach ${phaseNow().len - 1} Wochen Aufbau machst du diese Woche weniger Sätze mit gleichem Gewicht. Danach geht es erholt weiter.`, btn('lightset', 'Trotzdem normal trainieren', 'data-v="0"'));
    else if (f && !f.kind && lightNow()) row('moon', 'Heute ein Satz weniger je Übung', d.sleep ? `Du hast nur ${Core.fmtMin(d.sleep)} geschlafen. So bleibt die Technik sauber und du erholst dich besser.` : 'Du hast heute leichter gewählt.', btn('lightset', 'Normal trainieren', 'data-v="0"'));
    else if (f && !f.kind) { const y = Core.addDays(today(), -1), t = Tag.tired(nx, Core.muscleSets(strength(), y, y, exBy), exBy); if (t.length) row('gym', `${und(t.map(m => MUSCLES[m]))} hatten gestern viel zu tun`, 'Ein Tag Pause für diese Muskeln bringt dir mehr als noch eine Einheit.', btn('anders', 'Training umbauen', `data-m="${t.join(' ')}"`)); }
  }
  if (flexOn()) { const t = dayT(), w = flexWord(), mp = mplan(), sum = mp ? Meal.daySum(mp.days[wdOf(today())], recBy, foodBy).k : 0, off = mp?.kind === 'auto' && !planOff(mp) && !(d.food || []).length && sum && Math.abs(sum - t.kcal) > t.kcal * .06; row('food', w, `${!f ? 'Ohne Training brauchst du weniger schnelle Energie.' : t.dc > 0 ? 'Damit hast du Energie für die Einheit und füllst danach die Speicher auf.' : 'Die Einheit braucht wenig Energie.'} Ziel heute: ${nf(t.kcal, 0)} kcal. Im Wochenschnitt bleibt dein Ziel gleich.`, off ? btn('foodfit', 'Essen von heute anpassen') : ''); }
  const at = f && f.kind !== 'mob' ? minOf(p.times?.[wdOf(today())]) : null; if (f && !did && at == null && !Object.keys(p.times || {}).length) row('moon', 'Wann trainierst du?', 'Mit deiner Uhrzeit legt Tonnova Mahlzeiten und Kohlenhydrate passend um das Training.', btn('tagset', 'Trainingszeiten eintragen'));
  if (!rows.length && !nx) return '';
  return `<section><div class="hd"><h2>Dein Tag, abgestimmt</h2><button class="t" data-a="tagset">Einstellen</button></div><div class="panel coach">${rows.join('')}${at != null ? timeline(at, f) : ''}<button class="b l" data-a="anders">Heute ist alles anders</button></div></section>`;
}
function timeline(at, f) {
  const dur = f.ex?.length ? minutes(todayVer(f)) : f.min || 60, sn = dietO().snack !== false, m = Tag.timing(at, dur, sn), now = new Date().getHours() * 60 + new Date().getMinutes(), g = prof().goal, eat = !prof().quiet, l = [[at, `Training: ${esc(f.name)}`, `etwa ${dur} Minuten`, 1]];
  if (eat) for (const s of [0, 1, 2, 3]) if (s !== 3 || sn) l.push([m.t[s], SLOTN[s], s === m.pre ? (s === 3 ? 'Leicht, viele Kohlenhydrate, wenig Fett' : 'Gute Grundlage, gut verdaulich') : s === m.post ? `Eiweiß und Kohlenhydrate${g === 'muskel' ? ' für den Aufbau' : g === 'kraft' ? ' für die nächste schwere Einheit' : ', das macht satt'}` : '']);
  return `<div class="tl">${l.sort((a, b) => a[0] - b[0]).map(([t, n, w, tr]) => `<div class="${t < now ? 'ov' : ''} ${tr ? 'tr0' : ''}"><b class="n">${clockOf(t)}</b><span><b>${n}</b>${w ? `<span class="s">${w}</span>` : ''}</span></div>`).join('')}</div>${eat ? `<p class="s">${at < 600 ? 'Magst du morgens nicht nüchtern trainieren, iss vorher eine halbe Banane. ' : ''}Die Zeiten sind Vorschläge. Wichtiger ist, was du über den ganzen Tag isst.</p>` : ''}`;
}
A.lightset = d => { setDay(today(), { light: d.v === '1' }); render(1); };
A.altoff = () => { setDay(today(), { alt: null, altWhy: null, typ: null }); render(1); toast('Es gilt wieder dein Plan'); };
// Änderungen am Essen von heute gelten nur heute, danach kommt der Wochenplan zurück
function tmpDay(items) { const p = clone(mplan()), i = wdOf(today()); if (p.tmp?.date !== today()) p.tmp = { date: today(), d: i, old: clone(p.days[i]) }; p.days[i] = items; savePlan(p); }
function untmp() { const p = mplan(); if (p?.tmp && p.tmp.date !== today()) { const n = clone(p); n.days[n.tmp.d] = n.tmp.old; delete n.tmp; savePlan(n); } }
const fitToday = () => { const p = mplan(); if (p) tmpDay(Meal.rescale([p.days[wdOf(today())]], dayT(), env())[0]); };
A.foodfit = () => { const old = clone(mplan()); fitToday(); undoPlan('Mengen für heute angepasst', old); };

A.tagset = () => { const p = prof(), can = flexCan(); openSheet('Tag abstimmen', `<div class="lab">An welchen Tagen trainierst du meistens?<div class="pick h">${WD.map((w, i) => `<button data-a="wdtog" data-v="${i}" aria-pressed="${wdays().includes(i)}" aria-label="${w}">${w.slice(0, 2)}</button>`).join('')}</div></div><p class="s">Deine Einheiten laufen reihum. Verschiebst du ein Training, rückt der Plan mit.</p><div class="lab" id="ttl">${timeRows()}</div>
  <label class="sw">Kohlenhydrate an Training und Ruhe anpassen<input type="checkbox" data-i="flex" ${can && p.flex !== false ? 'checked' : ''} ${can ? '' : 'disabled'}></label><p class="s">${can ? 'An Trainingstagen etwas mehr, an Ruhetagen etwas weniger. Eiweiß, Fett und der Wochenschnitt bleiben gleich.' : 'Bei deinen Angaben hält Tonnova die Tagesziele bewusst gleichmäßig.'}</p><label class="sw">Nach Aufbauwochen eine leichte Woche<input type="checkbox" data-i="phase" ${p.phase !== false ? 'checked' : ''}></label><p class="s">Gilt für Pläne, die Tonnova erstellt: jede vierte Trainingswoche, für Einsteiger jede achte.${phaseNow() ? ` Du bist in Woche ${phaseNow().i} von ${phaseNow().len}.` : ''}</p><button class="b w" data-a="tagdone">Fertig</button>`); };
const timeRows = () => `Um wie viel Uhr?<div class="gl" style="font-weight:500">${wdays().map((i, j) => `<div class="hd" style="padding:5px 0"><span>${WD[i]}</span><input type="time" data-i="ttime" data-v="${i}" value="${prof().times?.[i] || ''}" aria-label="Trainingszeit am ${WD[i]}" style="width:130px"></div>`).join('')}</div>${wdays().length > 1 ? '<button class="t" data-a="ttall">Erste Uhrzeit für alle Tage übernehmen</button>' : ''}`;
I.ttime = (d, el) => { const t = { ...(prof().times || {}) }; el.value ? t[d.v] = el.value : delete t[d.v]; saveProfile({ times: t }); S.tch = 1; };
A.ttall = () => { const v = wdays().map(i => prof().times?.[i]).find(Boolean); if (!v) return toast('Trag zuerst eine Uhrzeit ein.'); saveProfile({ times: Object.fromEntries(wdays().map(i => [i, v])) }); S.tch = 1; $('#ttl').innerHTML = timeRows(); };
A.tagdone = () => { closeSheet(); render(1); if (S.tch && mplan()?.kind === 'auto') toast('Essensplan an die neuen Zeiten anpassen?', () => A.preroll(), 'Ja'); S.tch = 0; };
I.phase = (_, el) => { saveProfile({ phase: el.checked }); };

/* Gelernter Bedarf */
const learned = () => { const p = prof(); if (p.quiet || p.noCut) return null; const t = Core.targets(p); return Tag.need(D.days, today(), { ...t, form: Core.targets({ ...p, need: null }).tdee }, Core.weightTrend, Core.addDays, Core.sum); };
const needTip = () => { const n = learned(); if (!n?.v) return null; const now = Core.targets(prof()).tdee, d = n.v - now; return Math.abs(d) < 80 ? null : { id: 'need', a: 'need', d: n.v, t: `Dein Körper verbraucht ${d > 0 ? 'mehr' : 'weniger'} als gedacht`, b: `Etwa ${nf(n.v, 0)} statt ${nf(now, 0)} kcal am Tag. Das ergibt sich aus ${n.n} Tagen Essen und deinem Gewichtsverlauf.`, l: 'Ziel neu berechnen' }; };
A.tip_need = d => { const old = clone(prof()), t = Core.targets(old); saveProfile({ need: { v: +d.d, bmr: t.bmr, at: today() }, own: null }); render(1); toast(`Neues Ziel: ${nf(goalT().kcal, 0)} kcal am Tag`, () => { Store.put('main', 'profile', old); render(1); }); };
A.unlearn = () => { saveProfile({ need: null }); A.macros(); render(1); toast('Es gilt wieder die Formel'); };
function needBox() {
  const p = prof(), n = learned(); if (!n) return ''; if (p.need) return `<div class="panel"><h3>Aus deinen Daten gelernt</h3><p class="s">Dein Verbrauch liegt bei etwa ${nf(Core.targets(p).tdee, 0)} kcal am Tag, Stand ${dShort(p.need.at)}. Ändert er sich deutlich, sagt Tonnova Bescheid.</p><button class="t" data-a="unlearn">Wieder nach Formel rechnen</button></div>`;
  if (n.v) return `<div class="panel"><h3>Dein echter Verbrauch</h3><p class="s">Aus ${n.n} Tagen Essen und deinem Gewichtsverlauf: etwa ${nf(n.v, 0)} kcal am Tag.</p><button class="b l" data-a="tip_need" data-d="${n.v}">Ziel neu berechnen</button></div>`;
  const m = n.miss, w = [m.food && `${m.food} ${m.food === 1 ? 'Tag' : 'Tage'} mit vollständig eingetragenem Essen`, m.kg && `${m.kg} ${m.kg === 1 ? 'Gewichtsmessung' : 'Gewichtsmessungen'}`].filter(Boolean); return `<div class="panel"><h3>Tonnova lernt deinen Verbrauch</h3><p class="s">${w.length ? `Es fehlen noch ${und(w)}.` : 'Wieg dich noch ein paar Tage weiter.'} Zwischen erster und letzter Messung sollten zwei Wochen liegen.</p></div>`;
}

/* Zielgewicht und Tempo */
const PACE = { cut: [[.25, 'Ruhig'], [.5, 'Normal'], [.75, 'Zügig']], up: [[.1, 'Ruhig'], [.2, 'Normal'], [.35, 'Zügig']] };
let AX = null;
A.aim = () => { const p = prof(); AX = { kg: p.aim?.kg || '', i: p.aim ? Math.max(0, PACE[p.aim.kg < p.kg ? 'cut' : 'up'].findIndex(x => x[0] === p.aim.pace)) : 1 }; openSheet('Zielgewicht', `<p>Jetzt: <b>${nf(p.kg)} kg</b></p><label>Zielgewicht in kg<input data-i="aimkg" inputmode="decimal" value="${AX.kg ? nf(AX.kg) : ''}" placeholder="${nf(p.kg)}"></label><div class="lab">Tempo<div class="pick h">${['Ruhig', 'Normal', 'Zügig'].map((l, i) => `<button data-a="aimp" data-v="${i}" aria-pressed="${AX.i === i}">${l}</button>`).join('')}</div></div><div id="aimo"></div><div class="btns foot"><button class="b" data-a="aimsave">Ziel speichern</button>${p.aim ? '<button class="b l" data-a="aimdel">Ohne Zielgewicht</button>' : ''}</div>`, { back: A.macros }); aimOut(); };
const aimCheck = () => { const p = prof(), kg = AX.kg; if (!(kg > 0)) return { e: '' }; if (!(kg >= 35 && kg <= 300)) return { e: 'Bitte prüfe das Gewicht.' }; if (p.age < 18 || p.noCut) return { e: 'Bei deinen Angaben plant Tonnova kein Zielgewicht. Besprich das bitte in deiner Praxis.' }; if (kg < p.kg && kg / (p.cm / 100) ** 2 < 18.5) return { e: `Unter ${nf(Math.ceil(18.5 * (p.cm / 100) ** 2 * 10) / 10)} kg beginnt bei deiner Größe Untergewicht. Dafür plant Tonnova kein Ziel.` }; if (Math.abs(kg - p.kg) < .5) return { aim: { kg, pace: .25 } }; return { aim: { kg, pace: PACE[kg < p.kg ? 'cut' : 'up'][AX.i][0] } }; };
function aimOut() { const c = aimCheck(), o = $('#aimo'), p = prof(); if (!c.aim) return o.innerHTML = c.e ? `<p class="s">${c.e}</p>` : ''; const t = Core.goal({ ...p, own: null, aim: c.aim }), wk = Math.abs(t.wk), n = wk ? Math.ceil(Math.abs(c.aim.kg - p.kg) / wk) : 0; o.innerHTML = `<div class="panel"><p><span class="big" style="font-size:40px">${nf(t.kcal, 0)}</span> kcal am Tag</p><p class="s">${macLine(t)}</p><p>${n ? `Etwa ${nf(wk, 2)} kg pro Woche, Ziel ungefähr ${Core.parse(Core.addDays(today(), n * 7)).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}.` : 'Damit hältst du dein Gewicht.'}</p><p class="s">Eine Schätzung. Der Körper reagiert nicht wie ein Taschenrechner, darum prüft Tonnova den Verlauf und schlägt Änderungen vor.</p></div>`; }
I.aimkg = (_, el) => { AX.kg = Core.r1(Core.num(el.value) || 0); aimOut(); }; A.aimp = (d, b) => { AX.i = +d.v; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); aimOut(); };
A.aimsave = () => { const c = aimCheck(); if (!c.aim) return toast(c.e || 'Trag dein Zielgewicht ein.'); const old = clone(prof()); saveProfile({ aim: c.aim, own: null }); closeSheet(); render(1); toast(`Neues Ziel: ${nf(goalT().kcal, 0)} kcal am Tag`, () => { Store.put('main', 'profile', old); render(1); }); };
A.aimdel = () => { saveProfile({ aim: null }); closeSheet(); render(1); toast('Zielgewicht entfernt'); };
A.wdtog = (d, b) => { const s = new Set(wdays()), v = +d.v; s.has(v) ? s.delete(v) : s.add(v); if (!s.size) return toast('Mindestens ein Tag bleibt.'); saveProfile({ wd: [...s].sort() }); b.setAttribute('aria-pressed', s.has(v)); $('#ttl').innerHTML = timeRows(); render(1); };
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
