// Einrichtung und Start
const optPick = (name, list, val, h) => `<div class="pick ${h ? 'h' : ''}" role="group">${list.map(([v, l, s]) => `<button type="button" data-a="opt" data-k="${name}" data-v="${v}" aria-pressed="${String(val) === String(v)}">${l}${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div><input type="hidden" name="${name}" id="b-${name}" value="${val}">`;
function bodyFields(p) {
  return `<div class="lab">Dein Ziel${optPick('goal', Object.entries(Core.GOALS), p.goal)}</div>
  <div class="lab">Trainingstage pro Woche${optPick('days', [2, 3, 4, 5, 6].map(n => [n, n]), p.days, 1)}</div>
  <div class="lab">Womit trainierst du?${optPick('eq', [['gym', 'Fitnessstudio'], ['kh', 'Kurzhanteln und Bank'], ['kg', 'Ohne Geräte']], p.eq)}</div>
  <div class="f3"><label>Alter<input id="b-age" name="age" inputmode="numeric" value="${p.age || ''}" placeholder="30" data-i="live"></label><label>Größe cm<input id="b-cm" name="cm" inputmode="numeric" value="${p.cm || ''}" placeholder="180" data-i="live"></label><label>Gewicht kg<input id="b-kg" name="kg" inputmode="decimal" value="${p.kg ? nf(p.kg) : ''}" placeholder="80" data-i="live"></label></div>
  <div class="lab">Geschlecht, für den Kalorienbedarf${optPick('sex', [['m', 'Mann'], ['w', 'Frau'], ['x', 'Divers']], p.sex, 1)}</div>
  <div class="lab">Dein Alltag ohne Training${optPick('act', Object.entries(Core.ACT).sort(), p.act)}</div>`;
}
A.opt = (d, b) => { b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#b-' + d.k, b.closest('form')).value = d.v; I.live(0, b); };
I.live = (_, el) => {
  const f = el.closest('form'), o = $('#live'); if (!o) return; const v = Object.fromEntries(new FormData(f)), b = readBody(v); try { localStorage.setItem('eisenzeit:entwurf', JSON.stringify(v)); } catch {}
  if (typeof b === 'string') { o.innerHTML = ''; return; } const t = Core.targets(b), tp = TEMPLATES.find(x => x.id === Core.recommendTemplate(b));
  o.innerHTML = `<div class="panel"><h2>Deine Empfehlung</h2><p><span class="big">${nf(t.kcal, 0)}</span> kcal am Tag</p><p class="s">${macLine(t)}</p>${t.noCut ? '<p>Bei deinem Alter oder Gewicht plant die App kein Kaloriendefizit. Du isst nach Bedarf und wirst durch das Training fitter.</p>' : ''}<p><b>${tp.name}</b><br><span class="s">${tp.why}</span></p></div>`;
};
const startDisc = () => dayDisc([{ p: .75, label: 'Training', value: '3 von 4', a: 'nichts', i: 'gym' }, { p: .55, label: 'Essen', value: '1.420', note: 'kcal', a: 'nichts' }, { p: .8, label: 'Schritte', value: '6.380', a: 'nichts' }]).replace(/<button /g, '<button tabindex="-1" aria-hidden="true" ');
V.start = () => {
  const web = window.TonnovaWeb?.landing(); if (web) return web;
  let d = {}; try { d = JSON.parse(localStorage.getItem('eisenzeit:entwurf')) || {}; } catch {}
  const p = { goal: d.goal || 'muskel', days: d.days || 3, eq: d.eq || 'gym', age: d.age, cm: d.cm, kg: Core.num(d.kg), sex: d.sex || 'm', act: d.act || 1.4 };
  setTimeout(() => { const f = $('#startform'); if (f) I.live(0, $('#b-age')); });
  return `<header class="field hero"><div class="wrap" style="max-width:640px">${brand}${startDisc()}<h1>Training, Essen und Fortschritt an einem Ort</h1><p class="s" style="font-size:16px;margin-top:10px">Beantworte sechs kurze Fragen. Daraus entstehen dein Trainingsplan und deine Kalorienziele.</p><div style="display:flex;flex-wrap:wrap;gap:0 22px;margin-top:6px"><button class="t" data-a="demoon">Erst mit Beispieldaten umsehen</button>${acc() ? '<button class="t" data-a="account">Ich habe schon ein Konto</button>' : ''}</div></div></header>
  <main class="wrap" style="max-width:640px">${Store.mode === 'lokal' && !window.TonnovaNative ? '<p class="s">Deine Einträge werden nur auf diesem Gerät gespeichert.</p>' : ''}<form id="startform" data-s="begin" class="sb" style="padding:0;gap:26px">${bodyFields(p)}<div id="live"></div><button class="b w">Loslegen</button></form></main>`;
};
A.begin = f => {
  const o = readBody(f); if (typeof o === 'string') return toast(o);
  const pl = Core.buildPlan(Core.recommendTemplate(o), o.goal);
  Store.put('main', 'profile', { ...o, stepGoal: 8000, sleepGoal: 480, bar: 20, since: today() }); if (!plans().list.length) Store.put('main', 'plans', { list: [pl], active: pl.id }); setDay(today(), { kg: o.kg });
  try { localStorage.removeItem('eisenzeit:entwurf'); } catch {} S.tab = 'heute'; render(); toast('Dein Plan ist fertig. Du kannst ihn jederzeit ändern.');
};

function boot(state) {
  if (state === 'langsam' && !booted) { $('#load').textContent = 'Das dauert länger als sonst. Prüfe deine Verbindung, die App versucht es weiter.'; return; }
  if (state === 'weg') { if (booted) return toast('Die Verbindung zu deinen Daten ist weg. Lade die Seite neu.'); return $('#app').innerHTML = `<header class="field"><div class="wrap"><h1>Deine Daten sind gerade nicht erreichbar</h1><p style="margin:12px 0 16px">Sie sind weiter gespeichert. Lade die Seite neu oder versuch es später noch einmal.</p><div class="btns"><button class="b on" data-a="reload">Neu laden</button><button class="b wh" data-a="golocal">Auf diesem Gerät weitermachen</button></div></div></header>`; }
  if (state === 'neu') { if (sheet.open || !$('#over').hidden || document.activeElement?.matches('input,textarea,select')) { S.stale = true; return; } return render(1); }
  if (state === 'leer') { closeSheet(); closeOver(); S.tab = 'heute'; return render(); }
  if (!booted) startAccount();
  booted = true; const h = location.hash.slice(1); if (PAGES.includes(h)) S.tab = h; if (hot?.tab && !S.hot) { Object.assign(S, hot, { hot: 1 }); }
  render(); if (D.main.active && prof()) A.resume(); syncWatch(false);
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
let dayNow = today(); setInterval(() => { if (today() !== dayNow) { if (S.date === dayNow) S.date = today(); dayNow = today(); boot('neu'); } }, 30000);
addEventListener('claude:export', e => { if (S.tab === 'training' && S.train === 'verlauf') e.detail.setRows('#app main', workouts().map(w => ({ Datum: w.date, Training: w.name, Minuten: Math.round((w.end - w.start) / 6e4), Übungen: (w.ex || []).map(x => `${exBy(x.id)?.name}: ${x.sets.map(s => `${s.w}x${s.r}`).join(' ')}`).join('; ') }))); });
