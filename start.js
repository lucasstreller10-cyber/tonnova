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
  const web = window.TonnovaWeb?.landing(); if (web) return web;
  if (ready) return vReady(); if (WZ?.page) return vWiz(); if (acc()?.user() && syncState === 'laeuft') return page('<div class="hi"><h1>Einen Moment</h1><p class="s">Deine Daten werden geladen.</p></div>');
  return acc()?.user() || guest() || Store.mode === 'db' ? vWay() : vLogin();
};
function vLogin() {
  const on = !!acc(), neu = Q.mode === 'neu';
  return page(`<div class="hi">${LOGO}<h1>${neu ? 'Leg dein Konto an' : 'Willkommen bei Tonnova'}</h1><p class="s">Training, Essen und Fortschritt an einem Ort.</p></div>
  ${on ? `${acc().apple ? `<button class="b w apple" data-a="acapple">${APPLE}Mit Apple ${neu ? 'registrieren' : 'anmelden'}</button><div class="or">oder mit E-Mail</div>` : ''}<form data-s="acgo" class="sb" style="padding:0;gap:16px">${mailField.replace('data-i="acmail"', `data-i="acmail" value="${esc(Q.mail)}"`)}<label>Passwort<input id="ac-p" name="pw" type="password" autocomplete="${neu ? 'new-password' : 'current-password'}" minlength="${neu ? 8 : 1}" required></label>${neu ? '<p class="s" style="margin-top:-6px">Mindestens 8 Zeichen.</p>' : ''}<p class="err" id="ac-e" role="alert"></p><button class="b w">${neu ? 'Konto anlegen' : 'Anmelden'}</button></form>
  <div class="hd"><button class="t" data-a="lmode">${neu ? 'Ich habe schon ein Konto' : 'Neues Konto anlegen'}</button>${neu ? '' : '<button class="t" data-a="acforgot">Passwort vergessen</button>'}</div><p class="s">Du meldest dich nur einmal an und bleibst auf diesem Gerät angemeldet.</p><button class="b l w" data-a="guest">Ohne Konto weiter</button>`
    : `<button class="b w" data-a="guest">Los geht’s</button><p class="s" style="text-align:center">Die Anmeldung mit E-Mail kommt mit einem der nächsten Updates. Bis dahin liegen deine Einträge nur auf diesem Gerät.</p>`}
  <button class="t" style="justify-self:center" data-a="demoon">Erst mit Beispieldaten umsehen</button>`, '');
}
A.lmode = () => { Q.mode = Q.mode === 'neu' ? 'an' : 'neu'; render(1); };
A.guest = () => { guest(1); render(); scrollTo(0, 0); };
const vWay = () => page(`<div><h1>Wie möchtest du starten?</h1><p class="s" style="font-size:16px;margin-top:10px">Du kannst später jederzeit wechseln.</p></div><section class="choice">${choice('wayhelp', 'r-huehnchenbowl', 'Mit Unterstützung', 'Du beantwortest ein paar Fragen. Tonnova empfiehlt dir Trainingsplan, Kalorienziele und Ernährungsplan.')}${choice('wayself', 'dumbbell', 'Selbst erstellen', 'Du stellst Training und Essen selbst zusammen.')}</section><div class="hd">${acc()?.user() ? `<span class="s" style="overflow-wrap:anywhere">Angemeldet als ${esc(acc().user().email || 'Apple-Konto')}</span><button class="t" data-a="accforce">Abmelden</button>` : acc() ? '<button class="t" data-a="account">Doch anmelden</button>' : ''}<button class="t" data-a="demoon">Beispieldaten ansehen</button></div>`);
function startWiz(self) { let d = {}; try { d = JSON.parse(localStorage.getItem('eisenzeit:entwurf')) || {}; } catch {} WZ = { page: true, self, i: 0, steps: self ? ['ziel', 'koerper', 'training'] : ['ziel', 'koerper', 'training', 'gesund', 'essen', 'vertraegt', 'alltag'], v: { goal: 'muskel', style: 'muskel', sex: 'm', act: 1.4, days: 3, eq: 'gym', tmin: 60, lvl: 1, cardio: 0, mob: '', tz: '', mac: 'auto', diet: 'alles', min: 35, snack: true, pers: 1, ...d } }; drawWiz(); }
A.wayhelp = () => startWiz(false); A.wayself = () => startWiz(true);
const vWiz = () => { const s = STEP[WZ.steps[WZ.i]]; return page(`<h1 style="font-size:clamp(28px,8vw,38px)">${s.t}</h1><div class="sb" style="padding:0;gap:22px" id="startform">${wizBody()}</div>`, `<div class="wz"><button class="icb" data-a="wback" aria-label="Zurück">${ic('left')}</button><span class="tr" role="img" aria-label="Schritt ${WZ.i + 1} von ${WZ.steps.length}"><i style="width:${(WZ.i + 1) / WZ.steps.length * 100}%;background:var(--acc)"></i></span></div>`); };
function finishStart() {
  const v = WZ.v, b = readBody(v), care = v.care || [], sick = care.length || (v.co?.length && b.age < 18), quiet = care.includes('ess'); if (typeof b === 'string') return toast(b);
  const p = { ...b, ...(quiet && b.goal === 'abnehmen' ? { goal: 'fit', style: 'fit' } : {}), stepGoal: STYLES[b.style]?.steps || 8000, sleepGoal: 480, bar: 20, since: today(), ...(sick ? careProfile(care) : {}) }; const own = !sick && !WZ.self && ownGoal(); if (own) p.own = own; if (!sick && !WZ.self && MACP[v.mac]?.s) p.split = MACP[v.mac].s;
  if (WZ.self) { saveStart(p, null, null, null); S.tab = 'training'; S.train = 'plan'; render(); return toast('Alles bereit. Leg jetzt deinen ersten Plan an.'); }
  const o = sick ? null : dietOf(v), t = Core.goal(p), pl = Train.plan({ ...p, min: +v.tmin || 60, lvl: +v.lvl || 2, cardio: +v.cardio || 0, mob: v.mob || '', sport: STYLES[p.style]?.sport || 'Laufen' }); if (v.tz) p.times = Object.fromEntries(wdays(p, pl).map(i => [i, v.tz])); let mp = null;
  if (o) { mp = makePlan(o, t, p, pl); if (!mp) return toast('Mit diesen Angaben bleiben zu wenige Rezepte übrig. Gib mehr Zeit zum Kochen oder streiche etwas.'); }
  ready = { p, o, pl, mp, t, care, sick, quiet }; render(); scrollTo(0, 0);
}
function saveStart(p, pl, o, mp) { Store.put('main', 'profile', p); if (pl && !plans().list.length) Store.put('main', 'plans', { list: [pl], active: pl.id }); if (o) Store.put('main', 'diet', o); if (mp) savePlan(mp); if (!p.quiet) setDay(today(), { kg: p.kg }); try { localStorage.removeItem('eisenzeit:entwurf'); } catch {} WZ = null; ready = null; S.pd = null; }
function vReady() {
  const { p, o, pl, mp, t, care, sick, quiet } = ready, fit = r => o ? Meal.adapt(r, Meal.ban(o)) : r;
  return page(`<h1 style="font-size:clamp(28px,8vw,38px)">${quiet ? 'Danke, dass du das sagst' : 'Unsere Empfehlung für dich'}</h1>${quiet ? '' : RECO(o?.co.length || sick)}
  ${quiet ? `<section class="panel">${HELP}</section>` : `<section class="panel"><h2>Empfohlene Tagesziele</h2><p><span class="big">${nf(t.kcal, 0)}</span> kcal</p><p class="s">${macLine(t)}</p>${p.lowP ? '<p class="s">Eiweiß ist hier der allgemeine Richtwert von 0,8 g je Kilogramm. Deine Praxis kann etwas anderes vorgeben.</p>' : t.noCut && !sick ? '<p class="s">Bei deinem Alter oder Gewicht plant die App kein Kaloriendefizit.</p>' : ''}</section>`}
  <section class="panel"><h2>Empfohlenes Training: ${esc(pl.name)}</h2><p class="s">${planWhy(pl)}</p><div>${pl.days.slice(0, 9).map(d => `<div class="row" style="min-height:44px;padding:6px 0"><span class="g"><b>${esc(d.name)}</b></span><span class="s">${dayLine(d)}</span></div>`).join('')}</div></section>
  ${mp ? `<section class="panel"><h2>Empfohlenes Essen für heute</h2><div>${mp.days[wdOf(today())].flatMap((l, s) => l.map(i => { const r = fit(RECIPES.find(r => r.id === i.r)); return `<div class="row">${entryPic({ rid: r.id, n: r.n })}<span class="g"><b>${esc(r.n)}</b><span class="s">${SLOTN[s]}, ${nf(Meal.nutri(r, foodBy).k * i.q, 0)} kcal</span></span></div>`; })).join('')}</div>${o.co.length || o.al.length ? `<p class="s">${o.al.length ? TRACE + ' ' : ''}${o.co.length ? 'Nimmst du Medikamente, zeig den Plan vorher in deiner Praxis und ändere nichts an der Dosis.' : ''}</p>` : ''}</section>` : sick && !quiet ? `<section class="panel"><h2>Essen plant besser deine Praxis</h2>${careText(care)}</section>` : ''}
  <button class="b w go" data-a="begin">Loslegen</button>`, `<div class="wz"><button class="icb" data-a="unready" aria-label="Zurück">${ic('left')}</button><span></span></div>`);
}
A.unready = () => { ready = null; render(); };
A.begin = () => { const r = ready; saveStart(r.p, r.pl, r.o, r.mp); S.tab = 'heute'; render(); toast(r.mp ? 'Alles ist gespeichert. Den Wochenplan findest du unter Essen.' : 'Alles ist gespeichert.'); };

function boot(state) {
  if (state === 'langsam' && !booted) { $('#load').textContent = 'Das dauert länger als sonst. Prüfe deine Verbindung, die App versucht es weiter.'; return; }
  if (state === 'weg') { if (booted) return toast('Die Verbindung zu deinen Daten ist weg. Lade die Seite neu.'); return $('#app').innerHTML = `<header class="field"><div class="wrap"><h1>Deine Daten sind gerade nicht erreichbar</h1><p style="margin:12px 0 16px">Sie sind weiter gespeichert. Lade die Seite neu oder versuch es später noch einmal.</p><div class="btns"><button class="b on" data-a="reload">Neu laden</button><button class="b wh" data-a="golocal">Auf diesem Gerät weitermachen</button></div></div></header>`; }
  if (state === 'neu') { if (sheet.open || !$('#over').hidden || document.activeElement?.matches('input,textarea,select')) { S.stale = true; return; } return render(1); }
  if (state === 'leer') { closeSheet(); closeOver(); S.tab = 'heute'; return render(); }
  if (!booted) startAccount();
  booted = true; const h = location.hash.slice(1); if (PAGES.includes(h)) S.tab = h; if (hot?.tab && !S.hot) { Object.assign(S, hot, { hot: 1 }); }
  if (prof()) untmp(); render(); if (D.main.active && prof()) A.resume(); else if (prof()) resumeFlow(); syncWatch(false);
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
let dayNow = today(); setInterval(() => { if (today() !== dayNow) { if (S.date === dayNow) S.date = today(); dayNow = today(); if (prof()) untmp(); boot('neu'); } }, 30000);
addEventListener('claude:export', e => { if (S.tab === 'training' && S.train === 'verlauf') e.detail.setRows('#app main', workouts().map(w => ({ Datum: w.date, Training: w.name, Minuten: Math.round((w.end - w.start) / 6e4), Übungen: (w.ex || []).map(x => `${exBy(x.id)?.name}: ${x.sets.map(s => `${s.w}x${s.r}`).join(' ')}`).join('; ') }))); });
