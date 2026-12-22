// Einrichtung und Start
const optPick = (name, list, val, h) => `<div class="pick ${h ? 'h' : ''}" role="group">${list.map(([v, l, s]) => `<button type="button" data-a="opt" data-k="${name}" data-v="${v}" aria-pressed="${String(val) === String(v)}">${l}${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div><input type="hidden" name="${name}" id="b-${name}" value="${val}">`;
function bodyFields(p) {
  return `<input type="hidden" name="goal" value="${p.goal}"><input type="hidden" name="style" value="${p.style || ''}">
  <div class="lab">Trainingstage pro Woche${optPick('days', [2, 3, 4, 5, 6].map(n => [n, n]), p.days, 1)}</div>
  <div class="lab">Womit trainierst du?${optPick('eq', [['gym', 'Fitnessstudio'], ['kh', 'Kurzhanteln und Bank'], ['kg', 'Ohne Geräte']], p.eq)}</div>
  <div class="f3" ${p.quiet ? 'hidden' : ''}><label>Alter<input id="b-age" name="age" inputmode="numeric" value="${p.age || ''}" placeholder="30" data-i="live"></label><label>Größe cm<input id="b-cm" name="cm" inputmode="numeric" value="${p.cm || ''}" placeholder="180" data-i="live"></label><label>Gewicht kg<input id="b-kg" name="kg" inputmode="decimal" value="${p.kg ? nf(p.kg) : ''}" placeholder="80" data-i="live"></label></div>
  <div class="lab">Geschlecht, für den Kalorienbedarf${optPick('sex', [['m', 'Mann'], ['w', 'Frau'], ['x', 'Divers']], p.sex, 1)}</div>
  <div class="lab">Dein Alltag ohne Training${optPick('act', Object.entries(Core.ACT).sort(), p.act)}</div>`;
}
A.opt = (d, b) => { b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#b-' + d.k, b.closest('form')).value = d.v; I.live(0, b); };
I.live = (_, el) => {
  const f = el.closest('form'), o = $('#live'); if (!o) return; const v = Object.fromEntries(new FormData(f)), b = readBody(v); try { localStorage.setItem('eisenzeit:entwurf', JSON.stringify(v)); } catch {}
  if (typeof b === 'string') { o.innerHTML = ''; return; } const t = Core.targets({ ...(prof() || {}), ...b }), tp = TEMPLATES.find(x => x.id === Core.recommendTemplate(b));
  o.innerHTML = `<div class="panel"><h2>Deine Empfehlung</h2><p><span class="big">${nf(t.kcal, 0)}</span> kcal am Tag</p><p class="s">${macLine(t)}</p>${t.noCut ? '<p>Bei deinem Alter oder Gewicht plant die App kein Kaloriendefizit. Du isst nach Bedarf und wirst durch das Training fitter.</p>' : ''}<p><b>${tp.name}</b><br><span class="s">${tp.why}</span></p></div>`;
};
const startDisc = () => dayDisc([{ p: .75, label: 'Training', value: '3 von 4', a: 'nichts', i: 'gym' }, { p: .55, label: 'Essen', value: '1.420', note: 'kcal', a: 'nichts' }, { p: .8, label: 'Schritte', value: '6.380', a: 'nichts' }]).replace(/<button /g, '<button tabindex="-1" aria-hidden="true" ');
// Reihenfolge beim ersten Öffnen: Anmelden, Weg wählen, Fragen, fertiger Plan
const guest = v => { try { return v ? localStorage.setItem('tonnova:gast', '1') : localStorage.getItem('tonnova:gast') === '1'; } catch { return S.guest = S.guest || !!v; } };
let ready = null;
const page = (body, top = brand) => `<div class="start"><header class="field"><div class="wrap" style="max-width:560px">${top}</div></header><main class="wrap" style="max-width:560px">${body}</main></div>`;
V.start = () => {
  if (S.redo && prof() && !locked()) return ready ? vReady() : WZ?.page ? vWiz() : vWay();
  const web = window.TonnovaWeb?.landing(); if (web) return web;
  if (ready) return vReady(); if (WZ?.page) return vWiz(); if (locked()) return vLogin(); if (acc()?.user() && syncState === 'laeuft') return page('<div class="hi"><h1>Einen Moment</h1><p class="s">Deine Daten werden geladen.</p></div>');
  return acc()?.user() || guest() || Store.mode === 'db' ? vWay() : vLogin();
};
function vLogin() {
  const on = !!acc(), out = locked() && prof(), neu = Q.mode === 'neu';
  return page(`<div class="hi">${LOGO}<h1>${neu ? 'Leg dein Konto an' : 'Willkommen bei Tonnova'}</h1><p class="s">${out ? 'Du bist abgemeldet. Deine Daten liegen weiter auf diesem Gerät. Meldest du dich an, kommen sie mit in dein Konto.' : 'Training, Essen und Fortschritt an einem Ort.'}</p></div>
  ${on ? `${acc().apple ? `<button class="b w apple" data-a="acapple">${APPLE}Mit Apple ${neu ? 'registrieren' : 'anmelden'}</button><div class="or">oder mit E-Mail</div>` : ''}<form data-s="acgo" class="sb" style="padding:0;gap:16px">${mailField.replace('data-i="acmail"', `data-i="acmail" value="${esc(Q.mail)}"`)}<label>Passwort<input id="ac-p" name="pw" type="password" autocomplete="${neu ? 'new-password' : 'current-password'}" minlength="${neu ? 8 : 1}" required></label>${neu ? '<p class="s" style="margin-top:-6px">Mindestens 8 Zeichen.</p>' : ''}<p class="err" id="ac-e" role="alert"></p><button class="b w">${neu ? 'Konto anlegen' : 'Anmelden'}</button></form>
  <div class="hd"><button class="t" data-a="lmode">${neu ? 'Ich habe schon ein Konto' : 'Neues Konto anlegen'}</button>${neu ? '' : '<button class="t" data-a="acforgot">Passwort vergessen</button>'}</div><p class="s">Du meldest dich nur einmal an und bleibst auf diesem Gerät angemeldet.</p><button class="b l w" data-a="guest">${out ? 'Mit den Daten auf diesem Gerät weiter' : 'Ohne Konto weiter'}</button>`
    : `<button class="b w" data-a="guest">Los geht’s</button><p class="s" style="text-align:center">Die Anmeldung mit E-Mail kommt mit einem der nächsten Updates. Bis dahin liegen deine Einträge nur auf diesem Gerät.</p>`}
  <button class="t" style="justify-self:center" data-a="demoon">Erst mit Beispieldaten umsehen</button>`, '');
}
A.lmode = () => { Q.mode = Q.mode === 'neu' ? 'an' : 'neu'; render(1); };
A.guest = () => { setOut(0); guest(1); render(); scrollTo(0, 0); };
// Einstieg: je Bereich wählen, wer ihn erstellt
const AREA = { train: ['Trainingsplan', 'dumbbell', { auto: 'Tonnova erstellt ihn passend zu deinem Ziel.', mit: 'Tonnova macht einen Vorschlag, und du tauschst Übungen, bis er passt.', selbst: 'Du stellst deine Einheiten selbst zusammen.' }], essen: ['Ernährungsplan', 'r-huehnchenbowl', { auto: 'Tonnova plant die ganze Woche mit Rezepten.', mit: 'Tonnova schlägt Gerichte vor, und du suchst aus.', selbst: 'Du füllst deinen Wochenplan selbst oder trägst nur ein, was du isst.' }], ziel: ['Kalorien und Nährwerte', 'waage', { auto: 'Tonnova errechnet sie aus deinen Angaben.', mit: 'Tonnova errechnet sie, und du passt sie an.', selbst: 'Du gibst deine eigenen Werte ein.' }] };
let WY = { train: 'auto', essen: 'auto', ziel: 'auto' };
const vWay = () => page(`<div>${S.redo ? '<button class="t" style="margin:0 0 10px" data-a="redox">Abbrechen</button>' : ''}<h1>Was soll Tonnova für dich erstellen?</h1><p class="s" style="font-size:16px;margin-top:10px">Wähle für jeden Bereich, wie du starten möchtest. Du kannst später jederzeit wechseln.</p></div>${Object.entries(AREA).map(([k, [n, pic, t]]) => `<section class="panel way"><div class="wh"><img src="img/${pic}.webp" width="56" height="56" alt=""><div><h2>${n}</h2><p class="s" id="wy-${k}">${t[WY[k]]}</p></div></div><div class="seg" style="margin:0" role="group" aria-label="${n}">${[['auto', 'Für mich'], ['mit', 'Gemeinsam'], ['selbst', 'Selbst']].map(([v, l]) => `<button data-a="wayset" data-k="${k}" data-v="${v}" aria-pressed="${WY[k] === v}">${l}</button>`).join('')}</div></section>`).join('')}<button class="b w go" data-a="waygo">Weiter</button><div class="hd" ${S.redo ? 'hidden style="display:none"' : ''}>${acc()?.user() ? `<span class="s" style="overflow-wrap:anywhere">Angemeldet als ${esc(acc().user().email || 'Apple-Konto')}</span><button class="t" data-a="accforce">Abmelden</button>` : acc() ? '<button class="t" data-a="account">Doch anmelden</button>' : ''}<button class="t" data-a="demoon">Beispieldaten ansehen</button></div>`);
A.wayset = (d, b) => { WY[d.k] = d.v; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#wy-' + d.k).textContent = AREA[d.k][2][d.v]; };
A.waygo = () => {
  let d = {}; try { d = JSON.parse(localStorage.getItem('eisenzeit:entwurf')) || {}; } catch {} const m = { ...WY }, food = m.essen !== 'selbst', all = Object.values(m).every(v => v === 'selbst');
  WZ = { page: true, self: all, m, i: 0, steps: ['ziel', 'koerper', 'training', 'tage', ...(all ? [] : ['gesund']), ...(food ? ['essen', 'vertraegt'] : []), ...(food || m.ziel !== 'auto' ? ['alltag'] : []), ...(m.train === 'mit' ? ['gtrain'] : []), ...(m.essen === 'mit' ? ['gessen'] : [])], v: { goal: 'muskel', style: 'muskel', sex: 'm', act: 1.4, days: 3, eq: 'gym', tmin: 60, lvl: 1, cardio: 0, mob: '', tz: '', mac: 'auto', diet: 'alles', min: 35, snack: true, pers: 1, eco: false, ...(S.redo && redoVals()), ...d } }; drawWiz();
};
const redoVals = () => { const p = prof(), o = clone(D.main.diet || {}), t = D.main.trainopt || {}; return { ...o, goal: p.goal, style: styKey(p), sex: p.sex, age: p.age, cm: p.cm, kg: p.kg, act: p.act, days: p.days, eq: p.eq, ...(t.lvl && { lvl: t.lvl, tmin: t.min }), care: p.quiet ? ['ess'] : [] }; };
A.wziel = () => { WZ.m.ziel = 'mit'; render(1); };
const wizSess = v => WZ.m.train === 'selbst' ? +v.days : Math.min(7, +v.days + (+v.cardio || 0) + (['tag', 'beides'].includes(v.mob) ? 1 : 0));
const wdHint = v => { const n = wizSess(v), w = v.wd.length; return w === n ? `${n} Einheiten, jede bekommt ihren festen Tag.` : w > n ? `${n} Einheiten auf ${w} Tagen. Manche kommen öfter dran.` : `${n} Einheiten auf ${w} ${w === 1 ? 'Tag' : 'Tagen'}. Sie wechseln sich über die Wochen ab.`; };
A.wwd = (d, b) => { const s = new Set(WZ.v.wd), v = +d.v; s.has(v) ? s.delete(v) : s.add(v); if (!s.size) return toast('Mindestens ein Tag bleibt.'); WZ.v.wd = [...s].sort((a, b) => a - b); press(b, s.has(v)); $('#w-wd').textContent = wdHint(WZ.v); keepWiz(); };
// Profil aus den Antworten, für Vorschau und Abschluss gleich
function wizProf() {
  const v = WZ.v, b = readBody(v), care = v.care || [], sick = !!(care.length || (v.co?.length && b.age < 18)), quiet = care.includes('ess'); if (typeof b === 'string') return b;
  const p = { ...b, ...(quiet && !styOkQuiet(b.style) ? { goal: 'fit', style: 'fit' } : {}), stepGoal: STYLES[b.style]?.steps || 8000, sleepGoal: 480, bar: 20, simple: true, since: today(), ...(S.redo && { since: prof().since || today(), bar: prof().bar || 20, simple: !!prof().simple, watch: prof().watch, ...(WZ.self && { noCut: prof().noCut, lowP: prof().lowP }) }), wd: v.wd || Tag.week(wizSess(v)), ...(sick ? careProfile(care) : {}) }, z = WZ.m.ziel !== 'auto', own = !sick && z && ownGoal();
  if (own) p.own = own; if (!sick && z && MACP[v.mac]?.s) p.split = MACP[v.mac].s; if (v.tz) p.times = Object.fromEntries(p.wd.map(i => [i, v.tz])); return { p, care, sick, quiet };
}
const styOkQuiet = k => !['abnehmen', 'bodybuilding'].includes(k);
const blankPl = p => ({ id: 'p0', week: p.wd.length, days: Array.from({ length: p.wd.length }, (_, i) => ({ id: 'd' + i, name: 'Training', ex: [] })) });
function wizPlan(p) { const v = WZ.v; if (WZ.m.train === 'selbst') return null; const sig = JSON.stringify([p.style, p.days, p.eq, v.tmin, v.lvl, v.cardio, v.mob, p.wd, v.split]); if (WZ.sig !== sig) { WZ.sig = sig; WZ.pl = placed({ ...Train.plan({ ...p, min: +v.tmin || 60, lvl: +v.lvl || 2, cardio: +v.cardio || 0, mob: v.mob || '', split: v.split || 'auto', sport: STYLES[p.style]?.sport || 'Laufen', seed: WZ.seed || 0 }), from: today() }, p.wd); } return WZ.pl; }
function wizMeals() { const r = wizProf(); if (typeof r === 'string') return null; const pl = wizPlan(r.p) || blankPl(r.p), o = dietOf(WZ.v), t = Core.goal(r.p), sig = JSON.stringify([o, t, pl.id, r.p.wd, r.p.times]); if (WZ.msig !== sig || !WZ.mp) { WZ.mp = makePlan(o, t, r.p, pl); WZ.msig = sig; } return WZ.mp; }
// Gemeinsam: Übungen tauschen
function wizTrain() {
  const { p } = wizProf(), pl = wizPlan(p), when = d => { const l = calFix(p, pl) ? p.wd.filter(i => baseId(Core.addDays(wkOf(), i), p, pl) === d.id) : []; return l.map(i => WD[i]).join(', '); };
  return `${pl.days.map((d, i) => `<div class="panel"><div class="hd"><div><h3>${esc(d.name)}</h3><p class="s">${when(d) || dayLine(d)}</p></div></div>${d.kind ? `<p class="s">${d.kind === 'cardio' ? Train.CMODE[d.mode][2] : Train.ROUT[d.routine][1]}</p>` : `<div class="list">${d.ex.map((e, j) => `<div class="row"><button class="g" data-a="gtx" data-n="${i}" data-j="${j}" aria-label="${exLine(e)} tauschen"><b>${exLine(e)}</b><span class="s">${e.sets} × ${e.lo}–${e.hi}</span></button><button class="icb" data-a="gtx" data-n="${i}" data-j="${j}" tabindex="-1" aria-hidden="true">${ic('swap')}</button><button class="icb" data-a="gtdel" data-n="${i}" data-j="${j}" aria-label="${exLine(e)} entfernen">${ic('x')}</button></div>`).join('')}</div><button class="t" data-a="gtx" data-n="${i}">${ic('plus')}Übung hinzufügen</button>`}</div>`).join('')}<button class="b l w" data-a="gtnew">Anderer Vorschlag</button>`;
}
A.gtx = d => { const l = WZ.pl.days[d.n].ex, e = d.j != null ? l[d.j] : null; pickExercise(x => { if (l.some((y, k) => y.id === x.id && k !== +d.j)) return toast('Diese Übung ist an dem Tag schon dabei.'); const [lo, hi] = Train.BW[x.id] || (e ? [e.lo, e.hi] : [8, 12]); e ? Object.assign(e, { id: x.id, lo, hi }) : l.push({ id: x.id, sets: 3, lo, hi, rest: 90 }); closeSheet(); render(1); }, e ? exBy(e.id)?.m : ''); };
A.gtdel = d => { const l = WZ.pl.days[d.n].ex; if (l.length < 2) return toast('Mindestens eine Übung bleibt.'); const [x] = l.splice(d.j, 1); render(1); toast('Übung entfernt', () => { l.splice(d.j, 0, x); render(1); }); };
A.gtnew = () => { const old = [WZ.pl, WZ.sig]; WZ.seed = (WZ.seed || 0) + 1; WZ.sig = null; render(1); toast('Neuer Vorschlag', () => { [WZ.pl, WZ.sig] = old; render(1); }); };
// Gemeinsam: Gerichte aussuchen
const wizT = () => { const { p } = wizProf(), pl = wizPlan(p) || blankPl(p); return weekT(Core.goal(p), p, pl, dietOf(WZ.v)); };
function wizFood() {
  const mp = wizMeals(), d = WZ.gd ?? wdOf(today()), o = dietOf(WZ.v), ban = Meal.ban(o), T = wizT()[d], q = wizProf().quiet; if (!mp) return '';
  return `<div class="days wd" style="margin:0">${WD.map((w, i) => `<button data-a="gfd" data-v="${i}" aria-pressed="${i === d}" aria-label="${w}"><span>${w.slice(0, 2)}</span></button>`).join('')}</div><div class="panel"><div class="hd"><h3>${WD[d]}</h3>${q ? '' : `<span class="s">Ziel ${nf(T.kcal, 0)} kcal</span>`}</div><div class="list">${mp.days[d].flatMap((l, s) => l.map((i, j) => { const r = Meal.adapt(RECIPES.find(x => x.id === i.r), ban); return `<button class="row" data-a="gfx" data-s="${s}" data-j="${j}">${entryPic({ rid: r.id, n: r.n })}<span class="g"><b>${esc(r.n)}</b><span class="s">${SLOTN[s]}, ${nf(Meal.nutri(r, foodBy).k * i.q, 0)} kcal</span></span>${ic('swap')}</button>`; })).join('')}</div></div><button class="b l w" data-a="gfnew">Andere Woche vorschlagen</button>`;
}
A.gfd = d => { WZ.gd = +d.v; render(1); };
A.gfx = d => { const w = WZ.gd ?? wdOf(today()), o = dietOf(WZ.v), l = Meal.alternatives(o, wizT()[w], WZ.mp, w, +d.s, env()).slice(0, 16); openSheet(`${SLOTN[d.s]} am ${WD[w]}`, `<div class="list">${l.map(x => `<button class="row" data-a="gfp" data-w="${w}" data-s="${d.s}" data-j="${d.j}" data-r="${x.id}" data-q="${x.q}">${entryPic({ rid: x.id, n: x.r.n })}<span class="g"><b>${esc(x.r.n)}</b><span class="s">${nf(x.k, 0)} kcal, ${nf(x.p, 0)} g Eiweiß</span></span></button>`).join('') || '<p style="padding:14px 0">Mit deinen Angaben gibt es hier nichts anderes.</p>'}</div>`); };
A.gfp = d => { WZ.mp.days[d.w][d.s][d.j] = { r: d.r, q: +d.q }; closeSheet(); render(1); };
A.gfnew = () => { const old = WZ.mp; WZ.mp = null; if (!wizMeals()) WZ.mp = old; render(1); toast('Neue Vorschläge', () => { WZ.mp = old; render(1); }); };
const vWiz = () => { const s = STEP[WZ.steps[WZ.i]]; return page(`<h1 style="font-size:clamp(28px,8vw,38px)">${s.t}</h1><div class="sb" style="padding:0;gap:22px" id="startform">${wizBody()}</div>`, `<div class="wz"><button class="icb" data-a="wback" aria-label="Zurück">${ic('left')}</button><span class="tr" role="img" aria-label="Schritt ${WZ.i + 1} von ${WZ.steps.length}"><i style="width:${(WZ.i + 1) / WZ.steps.length * 100}%;background:var(--acc)"></i></span></div>`); };
function finishStart() {
  const r = wizProf(); if (typeof r === 'string') return toast(r); const { p, care, sick, quiet } = r, m = WZ.m, pl = wizPlan(p);
  if (WZ.self) { saveStart(p, null, null, emptyWeek()); S.tab = 'training'; S.train = 'plan'; render(); return toast('Alles bereit. Leg jetzt deinen ersten Plan an.'); }
  const o = sick || m.essen === 'selbst' ? null : dietOf(WZ.v), t = Core.goal(p); let mp = null;
  if (o) { mp = wizMeals(); if (!mp) return toast('Mit diesen Angaben bleiben zu wenige Rezepte übrig. Gib mehr Zeit zum Kochen oder streiche etwas.'); }
  ready = { p, o, pl, mp, t, care, sick, quiet, m }; render(); scrollTo(0, 0);
}
const emptyWeek = () => ({ kind: 'own', days: emptyDays(), at: today() });
function saveStart(p, pl, o, mp) { const re = S.redo; S.redo = false; Store.put('main', 'profile', p); if (pl && (re || !plans().list.length)) Store.put('main', 'plans', { list: [...clone(plans().list), pl], active: pl.id }); if (re) { S.cd = S.cw = null; if (cyc()) Store.put('main', 'cycle', null); } if (o) Store.put('main', 'diet', o); if (mp) savePlan(mp); /* Die Angabe bei der Einrichtung ist keine Messung und gehört nicht in den Verlauf */ if (!p.quiet && re && p.kg !== lastKg()) setDay(today(), { kg: p.kg }); try { localStorage.removeItem('eisenzeit:entwurf'); } catch {} WZ = null; ready = null; S.pd = null; }
function vReady() {
  const { p, o, pl, mp, t, care, sick, quiet, m } = ready, fit = r => o ? Meal.adapt(r, Meal.ban(o)) : r;
  return page(`<h1 style="font-size:clamp(28px,8vw,38px)">${quiet ? 'Danke, dass du das sagst' : m.train === 'mit' || m.essen === 'mit' ? 'Euer gemeinsamer Plan' : 'Unsere Empfehlung für dich'}</h1>${quiet ? '' : RECO(o?.co.length || sick)}
  ${quiet ? `<section class="panel">${HELP}</section>` : `<section class="panel"><h2>${m.ziel === 'auto' || sick ? 'Empfohlene Tagesziele' : 'Deine Tagesziele'}</h2><p><span class="big">${nf(t.kcal, 0)}</span> kcal</p><p class="s">${macLine(t)}</p>${p.lowP ? '<p class="s">Eiweiß ist hier der allgemeine Richtwert von 0,8 g je Kilogramm. Deine Praxis kann etwas anderes vorgeben.</p>' : t.noCut && !sick ? '<p class="s">Bei deinem Alter oder Gewicht plant die App kein Kaloriendefizit.</p>' : ''}</section>`}
  ${pl ? `<section class="panel"><h2>${m.train === 'mit' ? 'Euer Training' : 'Empfohlenes Training'}: ${esc(pl.name)}</h2><p class="s">${pl.split === 'ziel' ? STYLES[p.style].d + '.' : planWhy(pl)}</p><div>${WD.map((w, i) => { const x = pl.days.find(d => d.id === baseId(Core.addDays(wkOf(), i), p, pl)); return `<div class="row" style="min-height:44px;padding:6px 0"><span class="s" style="flex:none;width:92px">${w}</span><span class="g">${x ? `<b>${esc(x.name)}</b>` : '<span class="s">Frei</span>'}</span></div>`; }).join('')}</div>${calFix(p, pl) ? '' : '<p class="s">Diese Woche. Danach wechseln sich die Einheiten ab.</p>'}</section>` : '<section class="panel"><h2>Training</h2><p>Deinen Trainingsplan stellst du selbst zusammen. Damit geht es gleich los.</p></section>'}
  ${mp ? `<section class="panel"><h2>${m.essen === 'mit' ? 'Euer Essen für heute' : 'Empfohlenes Essen für heute'}</h2><div>${mp.days[wdOf(today())].flatMap((l, s) => l.map(i => { const r = fit(RECIPES.find(r => r.id === i.r)); return `<div class="row">${entryPic({ rid: r.id, n: r.n })}<span class="g"><b>${esc(r.n)}</b><span class="s">${SLOTN[s]}, ${nf(Meal.nutri(r, foodBy).k * i.q, 0)} kcal</span></span></div>`; })).join('')}</div>${o.co.length || o.al.length ? `<p class="s">${o.al.length ? TRACE + ' ' : ''}${o.co.length ? 'Nimmst du Medikamente, zeig den Plan vorher in deiner Praxis und ändere nichts an der Dosis.' : ''}</p>` : ''}</section>` : sick && !quiet ? `<section class="panel"><h2>Essen plant besser deine Praxis</h2>${careText(care)}</section>` : m.essen === 'selbst' && !quiet ? '<section class="panel"><h2>Essen</h2><p>Dein Wochenplan ist noch leer. Du füllst ihn unter Essen selbst.</p></section>' : ''}
  <button class="b w go" data-a="begin">Loslegen</button>`, `<div class="wz"><button class="icb" data-a="unready" aria-label="Zurück">${ic('left')}</button><span></span></div>`);
}
A.unready = () => { ready = null; render(); };
A.begin = () => { const r = ready, k = ['profile', 'plans', 'diet', 'mealplan', 'cycle'], old = S.redo && k.map(x => clone(D.main[x] || null)), un = old ? () => { k.forEach((x, i) => Store.put('main', x, old[i])); render(1); } : undefined; saveStart(r.p, r.pl, r.o, r.mp || (r.m.essen === 'selbst' && !r.quiet ? emptyWeek() : null)); if (!r.pl) { S.tab = 'training'; S.train = 'plan'; render(); return toast('Alles ist gespeichert. Leg jetzt deinen Trainingsplan an.', un); } S.tab = 'heute'; render(); toast(r.mp ? 'Alles ist gespeichert. Den Wochenplan findest du unter Essen.' : 'Alles ist gespeichert.', un); };

function boot(state) {
  if (state === 'langsam' && !booted) { $('#load').textContent = 'Das dauert länger als sonst. Prüfe deine Verbindung, die App versucht es weiter.'; return; }
  if (state === 'weg') { if (booted) return toast('Die Verbindung zu deinen Daten ist weg. Lade die Seite neu.'); return $('#app').innerHTML = `<header class="field"><div class="wrap"><h1>Deine Daten sind gerade nicht erreichbar</h1><p style="margin:12px 0 16px">Sie sind weiter gespeichert. Lade die Seite neu oder versuch es später noch einmal.</p><div class="btns"><button class="b on" data-a="reload">Neu laden</button><button class="b wh" data-a="golocal">Auf diesem Gerät weitermachen</button></div></div></header>`; }
  if (state === 'neu') { if (sheet.open || !$('#over').hidden || document.activeElement?.matches('input,textarea,select')) { S.stale = true; return; } return render(1); }
  if (state === 'leer') { closeSheet(); closeOver(); S.tab = 'heute'; return render(); }
  if (!booted) startAccount();
  booted = true; const at = prof() && autoTune(); if (at) setTimeout(() => toast(`Plan angepasst: ${at.x.t}`, at.un), 900); const h = location.hash.slice(1); if (PAGES.includes(h)) S.tab = h; if (hot?.tab && !S.hot) { Object.assign(S, hot, { hot: 1 }); }
  if (prof()) { untmp(); cycSync(); } render(); if (!locked()) { if (D.main.active && prof()) A.resume(); else if (prof()) resumeFlow(); } syncWatch(false);
}
A.reload = () => location.reload(); A.golocal = () => Store.local();
let hot = null;
const go = d => { hot = d?.tab ? d : null; Store.init(boot); };
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (prof() && PAGES.includes(h) && h !== S.tab) { S.tab = h; render(); } });
window.claude?.hot?.snapshot?.(() => ({ tab: S.tab, train: S.train, rec: S.rec, prog: S.prog, date: S.date, span: S.span, xsel: S.xsel, rtag: S.rtag }));
window.claude?.hot?.ready ? window.claude.hot.ready(go) : go(window.claude?.hot?.data);
if (window.claude?.use) {
  claude.use('sample').then(s => { sample = s; if (s && booted && prof() && !sheet.open && $('#over').hidden && !document.activeElement?.matches('input,textarea,select')) render(1); }).catch(() => {});
  claude.use('downloads').then(s => downloads = s).catch(() => {});
}
// Über Mitternacht offen: auf den neuen Tag springen
let dayNow = today(); setInterval(() => { if (today() !== dayNow) { if (S.date === dayNow) S.date = today(); dayNow = today(); if (prof()) { untmp(); cycSync(); } boot('neu'); } }, 30000);
addEventListener('claude:export', e => { if (S.tab === 'training' && S.train === 'verlauf') e.detail.setRows('#app main', workouts().map(w => ({ Datum: w.date, Training: w.name, Minuten: Math.round((w.end - w.start) / 6e4), Übungen: (w.ex || []).map(x => `${exBy(x.id)?.name}: ${x.sets.map(s => `${s.w}x${s.r}`).join(' ')}`).join('; ') }))); });
