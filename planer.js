// Trainingsplan nach Vorgaben, Seiten für Cardio und Mobility, Einheiten im Plan bearbeiten
const MOBOPT = [['', 'Keine'], ['warm', 'Fünf Minuten vor jedem Krafttraining'], ['tag', 'Eine eigene Einheit pro Woche'], ['beides', 'Beides']];
const planWhy = p => `${{ full: 'Jeder Muskel kommt mehrmals pro Woche dran.', ul: 'Oberkörper und Beine im Wechsel, mit genug Erholung dazwischen.', ppl: 'Drücken, Ziehen und Beine getrennt, die Tage laufen reihum.', mix: 'Viel Training, gut auf die Woche verteilt.' }[p.split] || Train.SPLITX[p.split]?.[3] || ''} ${p.days.some(d => d.kind === 'cardio') ? 'Cardio liegt zwischen den Krafttagen.' : ''}`.trim();
let GO = null, GP = null;
// Aufteilung wählen: Empfehlung zuerst, danach alle, die zur Ausstattung passen
function splitPick(o, act, cur) {
  const q = { ...o, days: +o.days, lvl: +o.lvl || 2 }, r = Train.recSplit(q), ok = k => Train.SPLITX[k][0].includes(q.days) && q.lvl >= Train.SPLITX[k][2], l = Object.keys(Train.SPLITX).filter(k => Train.splitOk(k, q.eq)).sort((a, b) => ok(b) - ok(a)), days = d => d.length > 1 ? `${d.slice(0, -1).join(', ')} oder ${d.at(-1)}` : d[0], sel = Train.splitOk(cur, q.eq) ? cur : 'auto';
  const btn = (v, n, t) => `<button type="button" data-a="${act}" data-k="split" data-v="${v}" aria-pressed="${sel === v}"><span style="display:grid;gap:2px"><span>${n}</span><small>${t}</small></span></button>`;
  return `<div class="lab">Aufteilung<div class="pick">${btn('auto', `Empfohlen: ${r.n}`, r.why)}</div><details ${sel !== 'auto' ? 'open' : ''}><summary style="color:var(--ac,var(--acc,#166b52));font-weight:700;padding:12px 0">Andere Aufteilung wählen</summary><div class="pick">${l.map(k => btn(k, Train.SPLITS[k][0], `${Train.SPLITX[k][3]} ${ok(k) ? `Passt zu ${q.days} Tagen.` : `Gedacht für ${days(Train.SPLITX[k][0])} Tage${Train.SPLITX[k][2] > 1 && q.lvl < 2 ? ' und etwas Erfahrung' : ''}.`}`)).join('')}</div><p class="s" style="font-weight:500;margin-top:10px">Bei gleich vielen Sätzen pro Woche wirken die Aufteilungen ähnlich gut. Nimm die, die du durchhältst.</p></details></div>`;
}
const gpick = (key, list, h) => `<div class="pick ${h ? 'h' : ''}" role="group">${list.map(([v, l]) => `<button type="button" data-a="gopt" data-k="${key}" data-v="${v}" aria-pressed="${String(GO[key]) === String(v)}">${l}</button>`).join('')}</div>`;
const gchips = (key, list) => `<div class="chips wrapc">${list.map(([v, l]) => `<button type="button" class="chip" data-a="gtog" data-k="${key}" data-v="${v}" aria-pressed="${GO[key].includes(v)}">${l}</button>`).join('')}</div>`;
A.gen = () => { const p = prof(); GO = { min: 60, lvl: strength().length > 24 ? 2 : 1, split: 'auto', focus: [], avoid: [], cardio: 0, sport: 'Laufen', mob: '', ...clone(D.main.trainopt || {}), goal: p.goal, style: styKey(p), days: p.days, eq: p.eq, seed: 0 }; drawGen(); };
function drawGen() {
  openSheet('Plan nach deinen Vorgaben', `<button class="row panel" style="display:flex" data-a="goal"><span class="g"><b>Ziel: ${STYLES[GO.style].n}</b><span class="s">${STYLES[GO.style].d}</span></span>${ic('right')}</button>
  <div class="lab">Krafttage pro Woche${gpick('days', [2, 3, 4, 5, 6].map(n => [n, n]), 1)}</div><div class="lab">Minuten pro Krafttraining${gpick('min', [30, 45, 60, 75, 90].map(n => [n, n]), 1)}</div>
  <div class="lab">Womit trainierst du?${gpick('eq', [['gym', 'Fitnessstudio'], ['kh', 'Kurzhanteln und Bank'], ['kg', 'Ohne Geräte']])}</div><div class="lab">Wie viel Erfahrung hast du?${gpick('lvl', Object.entries(Train.LEVEL))}</div>
  <div class="lab">Fokus, höchstens zwei${gchips('focus', Object.entries(Train.FOCUS).map(([k, v]) => [k, v[0]]))}</div>
  <div class="lab">Cardio-Einheiten pro Woche dazu${gpick('cardio', [0, 1, 2, 3, 4].map(n => [n, n || 'Keine']), 1)}<label class="s">Sportart<select data-i="gsport">${CARDIO.map(c => `<option ${c === GO.sport ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div><div class="lab">Mobility${gpick('mob', MOBOPT)}</div>
  ${splitPick(GO, 'gopt', GO.split)}
  <div class="lab">Was möchtest du schonen?${gchips('avoid', Object.entries(Train.AVOID).map(([k, v]) => [k, v[0]]))}</div><p class="s">Tonnova lässt dann Übungen weg, die diese Stelle stark fordern. Bei Schmerzen oder einer Verletzung klär vorher in einer Praxis, was dir guttut.</p>
  <div class="btns foot"><button class="b" data-a="gmake">Plan erstellen</button></div>`, { back: A.newplan });
}
A.gopt = (d, b) => { GO[d.k] = ['days', 'min', 'lvl', 'cardio'].includes(d.k) ? +d.v : d.v; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (['eq', 'days', 'lvl', 'split'].includes(d.k)) { if (!Train.splitOk(GO.split, GO.eq)) GO.split = 'auto'; const y = sheet.scrollTop; drawGen(); sheet.scrollTop = y; } };
A.gtog = (d, b) => { const l = GO[d.k], i = l.indexOf(d.v); if (i >= 0) l.splice(i, 1); else if (d.k === 'focus' && l.length > 1) return toast('Zwei Schwerpunkte reichen, sonst ist nichts mehr Schwerpunkt.'); else l.push(d.v); b.setAttribute('aria-pressed', i < 0); };
I.gsport = (_, el) => { GO.sport = el.value; };
A.gmake = () => { GP = Train.plan(GO); if (GP.days.some(d => !d.kind && d.ex.length < 2)) return toast('Mit diesen Angaben bleiben zu wenige Übungen übrig. Schone weniger Stellen oder wähle mehr Ausstattung.'); drawGP(); };
function drawGP() {
  const ms = Train.weekSets(GP, GO.days, exBy), top = Object.entries(ms).filter(([, n]) => n >= 1).sort((a, b) => b[1] - a[1]);
  openSheet('Dein Vorschlag', `<p class="reco"><b>Empfehlung</b><span>Unverbindlich, kein ärztlicher Rat.</span></p><div><h2>${esc(GP.name)}</h2><p class="s">${GP.split === 'ziel' ? STYLES[GO.style].d + '.' : planWhy(GP)}</p></div>
  ${GP.days.map(d => `<div class="panel"><div class="hd"><h3>${esc(d.name)}</h3><span class="s">${d.kind ? '' : 'etwa '}${minutes(d)} Min.</span></div>${d.kind ? `<p class="s">${d.kind === 'cardio' ? Train.CMODE[d.mode][2] : Train.ROUT[d.routine][1]}</p>` : `<ul class="gl">${d.warm ? '<li><span>Aufwärmen</span><span class="s">5 Min.</span></li>' : ''}${d.ex.map(e => `<li><span>${exLine(e)}</span><span class="s n">${e.sets} × ${e.lo}–${e.hi}</span></li>`).join('')}</ul>`}</div>`).join('')}
  <details><summary>Sätze pro Muskel und Woche</summary><ul class="gl">${top.map(([m, n]) => `<li><span>${MUSCLES[m]}</span><b class="n">${nf(n, 0)}</b></li>`).join('')}</ul><p class="s">Etwa 10 bis 20 Sätze gelten für den Muskelaufbau als guter Rahmen. Am Anfang reicht weniger.</p></details>
  <div class="btns foot"><button class="b" data-a="gtake">Plan übernehmen</button><button class="b l" data-a="gagain">Andere Übungen</button><button class="b l" data-a="gedit">Selbst anpassen</button></div>`, { back: drawGen });
}
const keepOpt = () => { const { goal, days, eq, seed, style, ...o } = GO; Store.put('main', 'trainopt', clone(o)); };
A.gagain = () => { GO.seed++; GP = Train.plan(GO); drawGP(); toast('Andere Übungen eingesetzt'); };
A.gtake = () => { keepOpt(); const old = clone(plans()), ps = clone(old); const wd = prof().wd?.length === GP.week ? prof().wd : Tag.week(GP.week); ps.list.push(placed({ ...clone(GP), from: today() }, wd)); ps.active = GP.id; Store.put('main', 'plans', ps); saveProfile({ wd }); S.cd = null; S.cw = null; closeSheet(); S.tab = 'training'; S.train = 'plan'; render(); toast(mplan()?.kind === 'auto' && !prof().quiet ? 'Plan übernommen. Essensplan auch neu erstellen?' : 'Plan übernommen', mplan()?.kind === 'auto' && !prof().quiet ? () => A.preroll() : () => { Store.put('main', 'plans', old); render(1); }, mplan()?.kind === 'auto' && !prof().quiet ? 'Ja' : 'Rückgängig'); };
A.gedit = () => { keepOpt(); editPlan(clone(GP)); };

/* ---------- Cardio und Mobility ---------- */
let CF = { sport: 'Laufen', mode: 'locker', min: 30, rounds: 8, on: 60, off: 90 };
const modeOf = s => Object.entries(Train.CMODE).filter(([k]) => k !== 'gehlauf' || s === 'Laufen');
const cDay = f => ({ kind: 'cardio', ex: [], lvl: D.main.trainopt?.lvl || 1, ...f, name: Train.title(f.sport, f.mode) });
function vCardio() {
  const d = cDay(CF), own = CF.mode === 'eigen', last = workouts().filter(w => w.cardio).slice(0, 5);
  return `<section class="panel"><div class="hd"><h2>Einheit starten</h2><span class="s" id="cf-t">${minutes(d)} Minuten</span></div><label>Sportart<select data-i="cf" data-k="sport">${CARDIO.map(c => `<option ${c === CF.sport ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
  <div class="lab"><div class="chips wrapc">${modeOf(CF.sport).map(([k, m]) => `<button class="chip" data-a="cmode" data-v="${k}" aria-pressed="${CF.mode === k}">${m[0]}</button>`).join('')}</div></div><p class="s">${Train.CMODE[CF.mode][2]}</p>
  ${own ? `<div class="f3">${[['rounds', 'Runden'], ['on', 'Schnell s'], ['off', 'Ruhig s']].map(([k, l]) => `<label class="s">${l}<input data-i="cf" data-k="${k}" inputmode="numeric" value="${CF[k]}"></label>`).join('')}</div>` : `<div class="hd"><b>Dauer</b><div class="step"><button class="rnd" data-a="cmin" data-n="-5" aria-label="5 Minuten weniger">${ic('minus')}</button><b style="min-width:76px;text-align:center">${CF.min} Min.</b><button class="rnd" data-a="cmin" data-n="5" aria-label="5 Minuten mehr">${ic('plus')}</button></div></div>`}
  <button class="b w go" data-a="cstart">Starten</button>${['intervall', 'eigen', 'tempo'].includes(CF.mode) ? '<p class="s">Harte Abschnitte nur, wenn du gesund bist. Bei Herz-Kreislauf-Beschwerden sprich vorher mit deiner Praxis.</p>' : ''}</section>
  <button class="b l" data-a="cardio">Vergangene Einheit eintragen</button>
  ${last.length ? `<section><h2>Zuletzt</h2><div class="list">${last.map(x => `<button class="row" data-a="winfo" data-id="${x.id}"><span class="g"><b>${esc(x.name)}</b><span class="s">${dRel(x.date)}, ${Math.max(1, Math.round((x.end - x.start) / 6e4))} Minuten${x.km ? `, ${nf(x.km, 2)} km` : ''}</span></span>${ic('right')}</button>`).join('')}</div></section>` : ''}`;
}
A.cmode = d => { CF.mode = d.v; render(1); }; A.cmin = d => { CF.min = Math.max(10, Math.min(120, CF.min + +d.n)); render(1); };
const LIM = { rounds: [1, 40], on: [10, 1200], off: [5, 1200], min: [5, 180] };
I.cf = (d, el) => { if (d.k === 'sport') { CF.sport = el.value; if (CF.mode === 'gehlauf' && CF.sport !== 'Laufen') CF.mode = 'locker'; return render(1); } const v = Math.round(Core.num(el.value)); if (v >= LIM[d.k][0]) { CF[d.k] = Math.min(LIM[d.k][1], v); $('#cf-t').textContent = `${minutes(cDay(CF))} Minuten`; } };
A.cstart = () => startFlow(cDay(CF));
const vMob = () => `<p class="s">Geführt mit Timer und Ansage. Geh nur so weit, wie es sich angenehm anfühlt.</p><div class="list">${Object.entries(Train.ROUT).filter(([k]) => k !== 'warmup' && k !== 'warmlo').map(([k, r]) => `<button class="row" data-a="mobinfo" data-r="${k}"><span class="g"><b>${r[0]}</b><span class="s">${r[1]}</span></span>${ic('right')}</button>`).join('')}</div>`;
let MB = { r: 'ganz', min: 10 };
A.mobinfo = d => { MB = { r: d.r, min: d.r === 'warm' ? 5 : MB.min }; drawMob(); };
A.mobmin = d => { MB.min = +d.v; drawMob(); };
const mDay = () => ({ kind: 'mob', ex: [], routine: MB.r, min: MB.min, name: Train.ROUT[MB.r][0] });
function drawMob() { openSheet(Train.ROUT[MB.r][0], `<p>${Train.ROUT[MB.r][1]}.</p><div class="lab">Dauer<div class="pick h">${[5, 10, 15].map(n => `<button data-a="mobmin" data-v="${n}" aria-pressed="${MB.min === n}">${n} Min.</button>`).join('')}</div></div>${flowList(Train.mobility(MB.r, MB.min))}<div class="btns foot"><button class="b" data-a="mobgo">Starten</button></div>`); }
A.mobgo = () => { closeSheet(); startFlow(mDay()); };
const secT = s => s >= 60 ? `${Math.floor(s / 60)}:${Core.pad(s % 60)} Min.` : `${s} s`;
// Gleiche Runden zusammenfassen, damit die Liste kurz bleibt
function flowList(b) {
  const l = b.filter(x => x.lv), out = [], seen = new Map();
  for (const x of l) { const n = x.n.replace(/ (links|rechts)$/, ''), k = n + x.s, y = seen.get(k); if (y) { y.c++; y.two ||= n !== x.n; } else { const z = { n, s: x.s, c: 1, two: false, cue: x.cue }; seen.set(k, z); out.push(z); } }
  return `<ul class="gl">${out.map(x => `<li>${figure(x.n, 'mini')}<span style="flex:1"><b>${esc(x.n)}</b>${/^Runde/.test(x.cue) ? '' : `<br><span class="s">${esc(x.cue)}</span>`}</span><span class="s n">${x.two ? `${secT(x.s)} je Seite` : x.c > 1 ? `${x.c} × ${secT(x.s)}` : secT(x.s)}</span></li>`).join('')}</ul>`;
}
const flowInfo = x => openSheet(x.name, `<p class="s">${dayLine(x)}</p>${x.kind === 'cardio' ? `<p>${Train.CMODE[x.mode][2]}</p>` : ''}${flowList(Train.blocks(x, doneOf(x)))}<div class="btns foot"><button class="b" data-a="startday" data-d="${x.id}">Einheit starten</button></div>`);

/* Cardio- und Mobility-Tage im Planeditor */
const kopt = (list, v) => list.map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${l}</option>`).join('');
function kindEdit(d, i) {
  const c = d.kind === 'cardio', f = (k, l) => `<label class="s">${l}<input data-i="kv" data-n="${i}" data-k="${k}" inputmode="numeric" value="${d[k]}" style="text-align:center"></label>`;
  return `<div class="panel"><div class="hd" style="flex-wrap:nowrap"><input id="pd-${d.id}" data-i="pdn" data-n="${i}" value="${esc(d.name)}" aria-label="Name der Einheit" style="font-weight:800" maxlength="40">${draft.days.length > 1 ? `<button class="icb" data-a="pddel" data-n="${i}" aria-label="${esc(d.name)} entfernen">${ic('trash')}</button>` : ''}</div>
  ${c ? `<div class="f2"><label class="s">Sportart<select data-i="kv" data-n="${i}" data-k="sport">${kopt(CARDIO.map(x => [x, x]), d.sport)}</select></label><label class="s">Art<select data-i="kv" data-n="${i}" data-k="mode">${kopt(modeOf(d.sport).map(([k, m]) => [k, m[0]]), d.mode)}</select></label></div>${d.mode === 'eigen' ? `<div class="f3">${f('rounds', 'Runden')}${f('on', 'Schnell s')}${f('off', 'Ruhig s')}</div>` : f('min', 'Minuten')}` : `<div class="f2"><label class="s">Programm<select data-i="kv" data-n="${i}" data-k="routine">${kopt(Object.entries(Train.ROUT).filter(([k]) => !/^warm/.test(k)).map(([k, r]) => [k, r[0]]), d.routine)}</select></label>${f('min', 'Minuten')}</div>`}</div>`;
}
I.kv = (d, el) => { const x = draft.days[d.n]; if (LIM[d.k]) { const v = Math.round(Core.num(el.value)); if (v >= LIM[d.k][0]) x[d.k] = Math.min(LIM[d.k][1], v); return; } const was = x.kind === 'cardio' ? Train.title(x.sport, x.mode) : Train.ROUT[x.routine][0]; x[d.k] = el.value; if (x.kind === 'cardio' && x.mode === 'gehlauf' && x.sport !== 'Laufen') x.mode = 'locker'; if (x.mode === 'eigen') { x.rounds ||= 8; x.on ||= 60; x.off ||= 90; } if (x.name === was || x.name === 'Mobility') x.name = x.kind === 'cardio' ? Train.title(x.sport, x.mode) : Train.ROUT[x.routine][0]; drawPlan(1); };
A.pdkind = d => { draft.days.push(d.k === 'cardio' ? { id: uid('d'), kind: 'cardio', name: 'Laufen locker', sport: 'Laufen', mode: 'locker', min: 30, lvl: D.main.trainopt?.lvl || 1, ex: [] } : { id: uid('d'), kind: 'mob', name: 'Mobility', routine: 'ganz', min: 10, ex: [] }); drawPlan(1); $('#over').scrollTo({ top: 1e6 }); };
