// Zustand, Navigation, Heute, Training, Profil
const D = Store.data;
const S = { tab: 'heute', train: 'plan', rec: 'rezepte', prog: 'kraft', date: Core.today(), exq: '', exm: '', rtag: '', rq: '', span: 28, xsel: null };
const A = {}; // Aktionen, aufgerufen über data-a
const prof = () => D.main.profile, today = () => Core.today();
const allEx = () => EXERCISES.concat(D.main.exercises?.list || []);
const exBy = id => allEx().find(e => e.id === id);
const allFoods = () => Store.all('foods').concat(FOODS), FOODM = new Map(FOODS.map(f => [f.id, f])), RECM = new Map(RECIPES.map(r => [r.id, r])), foodBy = id => D.foods[id] || FOODM.get(id) || FoodDB.byId(id);
// Rezepte immer passend zu Ernährungsweise, Unverträglichkeiten und Krankheiten zeigen
const fitted = new Map(), fitKey = () => { const o = dietE(); return !D.main.diet && !o.also ? '' : JSON.stringify([o.diet, o.al, o.co, o.no, o.also]); }, fitRec = (r, _, __, key = fitKey()) => { if (!r || !key) return r; const o = dietE(), k = r.id + key; if (r.own || !fitted.has(k)) { if (fitted.size > 9000) fitted.clear(); fitted.set(k, Meal.adapt(r, Meal.ban(o))); } return fitted.get(k); };
const allRec = () => Store.all('recipes').concat(RECIPES).map((k => r => fitRec(r, 0, 0, k))(fitKey())), recBy = id => fitRec(D.recipes[id] || RECM.get(id)), sums = new WeakMap(), recSum = r => { if (r.own) return Core.recipeSum(r, foodBy); let s = sums.get(r); if (!s) sums.set(r, s = Core.recipeSum(r, foodBy)); return { ...s }; };
const workouts = () => Store.all('workouts').sort((a, b) => b.start - a.start), strength = () => workouts().filter(w => w.ex);
const plans = () => D.main.plans || { list: [], active: null }, plan = () => plans().list.find(p => p.id === plans().active) || plans().list[0] || null;
const day = (d = S.date) => D.days[d] || {};
const setDay = (d, patch) => Store.put('days', d, { ...clone(day(d)), ...patch });
const goalT = () => Core.goal(prof()), weekGoal = () => plan()?.week || prof().days;
const weekCount = () => { const w = Core.weekStart(today()); return workouts().filter(x => x.date >= w && (!x.mob || x.dayId)).length; };
const lastKg = () => { const k = Object.keys(D.days).filter(k => D.days[k].kg).sort().at(-1); return k ? D.days[k].kg : prof()?.kg; };
let sample = null, downloads = null, booted = false;

const TABS = [['heute', 'Heute', 'home'], ['training', 'Training', 'gym'], ['essen', 'Essen', 'food'], ['fortschritt', 'Fortschritt', 'chart']], PAGES = [...TABS.map(t => t[0]), 'rezepte'];
const V = {};
const seg = (key, list) => `<div class="seg" role="group">${list.map(([k, l]) => `<button data-a="seg" data-k="${key}" data-v="${k}" aria-pressed="${S[key] === k}">${l}</button>`).join('')}</div>`;
const head = (title, sub = '', extra = '') => `<header class="plain"><div class="wrap"><div class="top"><div><h1>${title}</h1>${sub ? `<p class="s">${sub}</p>` : ''}</div><button class="icb" data-a="profile" aria-label="Profil und Einstellungen">${ic('gear')}</button></div>${extra}</div></header>`;

function render(keep) {
  const y = scrollY; 
  const no = !prof() || locked() || S.redo; $('#nav').hidden = no; if (no) return $('#app').innerHTML = V.start();
  $('#nav').innerHTML = `<div class="tabs">${TABS.filter(t => !prof().quiet || t[0] !== 'essen').map(([k, l, i]) => `<button data-a="tab" data-v="${k}" ${S.tab === k || (k === 'essen' && S.tab === 'rezepte') ? 'aria-current="page"' : ''}>${ic(i)}${l}</button>`).join('')}</div><button class="plus" data-a="quickadd" aria-label="Schnell eintragen">${ic('plus')}</button>`;
  const note = Store.mode === 'demo' ? `<div class="note"><div class="wrap"><span>Beispieldaten, nichts wird gespeichert.</span><button class="t" data-a="demooff" style="color:inherit;text-decoration:underline">Beenden</button></div></div>` : Store.mode === 'lokal' && !window.TonnovaNative && !window.TonnovaWeb?.installed() ? `<div class="note"><div class="wrap">Deine Einträge werden nur auf diesem Gerät gespeichert.</div></div>` : '';
  if (prof().quiet && ['essen', 'rezepte'].includes(S.tab)) S.tab = 'heute';
  $('#app').innerHTML = note + V[S.tab]();
  if (S.tab === 'heute') S.barSeen = today() + weekCount() + Core.sum(day(today()).food || []).k; drawCharts(); scrollTo(0, keep ? y : 0);
}
A.tab = d => { const go = () => { S.tab = d.v; S.date = today(); render(); hash(); }; if (document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches && !document.hidden) document.startViewTransition(go).finished.catch(() => {}); else go(); };
A.quickadd = () => { const act = D.main.active, nx = nextSess(), q = [['dumbbell', act ? 'Training fortsetzen' : 'Training starten', act ? 'data-a="resume"' : nx ? `data-a="startday" data-d="${nx.id}"` : 'data-a="startfree"'], ['salat', 'Essen eintragen', `data-a="addfood" data-date="${today()}"`], ['wasser', 'Glas Wasser', 'data-a="quickwater"'], ['waage', 'Gewicht', 'data-a="weigh"'], ['mond', 'Schlaf und Schritte', 'data-a="health"'], ['laufschuh', 'Ausdauer', 'data-a="cardio"']];
  openSheet('Was möchtest du eintragen?', `<div class="quick">${q.filter(x => !prof().quiet || !['salat', 'waage'].includes(x[0])).map(([i, l, a]) => `<button ${a}><img class="fi" src="img/${i}.webp" width="52" height="52" alt="">${l}</button>`).join('')}</div>`); };
A.quickwater = () => { closeSheet(); A.water({ date: today(), n: 250 }); toast(`${nf((day(today()).water || 0) / 1000, 2)} l Wasser heute`, () => A.water({ date: today(), n: -250 })); };
A.seg = d => { S[d.k] = d.v; render(); };
A.sheetclose = closeSheet; A.sheetback = () => sheetBack?.();
// Nie stumm stehen bleiben: unerwartete Fehler sagen, damit man sie melden kann
let errAt = 0; addEventListener('error', e => { if (!e.message || Date.now() - errAt < 4000) return; errAt = Date.now(); toast(`Das hat nicht geklappt. Fehler: ${String(e.message).slice(0, 90)}`); });
const hash = () => { try { history.replaceState(null, '', '#' + S.tab); } catch {} };

sheet.addEventListener('close', () => { if (S.stale && !sheet.open && $('#over').hidden) { S.stale = false; render(1); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) A[b.dataset.a](b.dataset, b, e); });
const I = {}; // Eingaben, aufgerufen über data-i
document.addEventListener('input', e => { const f = I[e.target.dataset?.i]; if (f) f(e.target.dataset, e.target); });
document.addEventListener('submit', e => { e.preventDefault(); const f = A[e.target.dataset.s]; if (f) f(Object.fromEntries(new FormData(e.target)), e.target); });

/* ---------- Heute ---------- */
const minutes = d => d.kind ? Math.round(Train.length(Train.blocks(d, doneOf(d))) / 60) : liftMin(d) + (d.warm || 0);
const doneOf = d => workouts().filter(x => x.dayId === d.id && x.planId === plan()?.id).length;
const dayLine = d => d.kind === 'cardio' ? `${Train.CMODE[d.mode][0]}, ${minutes(d)} Minuten` : d.kind ? `${Train.ROUT[d.routine]?.[0] || 'Mobility'}, ${minutes(d)} Minuten` : `${d.ex.length} Übungen, etwa ${minutes(d)} Minuten`;
const dayMark = d => `<span class="mark">${d?.kind === 'mob' ? ic('flex') : `<img class="fi" src="img/${d?.kind ? 'laufschuh' : 'dumbbell'}.webp" width="50" height="50" alt="">`}</span>`;
const nextLift = pl => { const n = nextSess(pl); if (!n?.kind) return n; const i = pl.days.findIndex(d => d.id === n.id); return [...pl.days.slice(i), ...pl.days.slice(0, i)].find(d => !d.kind) || null; };
const liftMin = d => Math.round(d.ex.reduce((a, e) => a + e.sets * (40 + e.rest), 0) / 300) * 5;
const weekDots = () => { const s = Core.weekStart(today()), did = new Set(workouts().map(w => w.date)); return [...'MDMDFSS'].map((l, i) => { const d = Core.addDays(s, i); return `<span class="${did.has(d) ? 'a' : d >= today() && plan() && sched(d) ? 'p' : ''} ${d === today() ? 'h' : ''}"><i>${did.has(d) ? ic('check') : ''}</i>${l}</span>`; }).join(''); };
const hello = () => { const h = new Date().getHours(); return h < 5 ? 'Gute Nacht' : h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend'; };
V.heute = () => {
  const p = prof(), pl = plan(), up = nextUp(pl), nx0 = up?.x, now = up?.d === today(), next = nx0 && (now || day(today()).alt ? todayVer(nx0) : nx0), act = D.main.active, n = weekCount(), did = workouts().filter(w => w.date === today()), d = day(today()), t = dayT(), s = Core.sum(d.food || []);
  const tips = Core.advice({ profile: p, workouts: strength(), days: D.days, plan: pl, byId: exBy, target: t }).filter(x => !(d.hide || []).includes(x.id) && !(pl && x.id === 'sleep') && !(p.quiet && ['fast', 'slow', 'bulk', 'protein'].includes(x.id))).slice(0, 2); const pt = painTip(); if (pt && !(d.hide || []).includes('pain')) tips.unshift(pt); const nt = needTip(); if (nt && !(d.hide || []).includes('need')) tips.unshift(nt);
  const title = act ? esc(act.name) : did.length ? `${esc(did[0].name)} geschafft` : next ? esc(next.name) : 'Freies Training';
  const sub = act ? 'Dein Training läuft' : did.length ? (next ? `Als Nächstes: ${up.d ? whenOf(up.d) + ', ' : ''}${esc(next.name)}` : 'Jetzt ist Erholung dran.') : next ? (now || !up.d ? [dayLine(next), now && atOf(today())].filter(Boolean).join(', ') : `${whenOf(up.d)} ${atOf(up.d)}`) : 'Leg einen Plan an oder trainiere einfach los.';
  const disc = dayDisc([{ p: n / weekGoal(), label: 'Training', value: `${n} von ${weekGoal()}`, note: 'diese Woche', a: 'tab', v: 'training' }, p.quiet ? { p: (d.sleep || 0) / (p.sleepGoal || 480), label: 'Schlaf', value: d.sleep ? Core.fmtMin(d.sleep) : 'Eintragen', em: !d.sleep, a: 'health' } : { p: s.k / t.kcal, label: 'Essen', value: nf(s.k, 0), note: `von ${nf(t.kcal, 0)} kcal`, a: 'tab', v: 'essen' },
    { p: (d.steps || 0) / (p.stepGoal || 8000), label: 'Schritte', value: d.steps != null ? nf(d.steps, 0) : 'Eintragen', em: d.steps == null, note: d.steps != null ? `von ${nf(p.stepGoal || 8000, 0)}` : '', a: 'health' }], S.barSeen === today() + n + s.k);
  return `<header class="field hero"><div class="wrap"><div class="top"><div><p class="s">${dLong(today())}</p><h1>${hello()}</h1></div><button class="icb" data-a="profile" aria-label="Profil und Einstellungen">${ic('gear')}</button></div>${disc}</div></header>
  <main class="wrap" style="padding-top:4px"><div class="next"><div class="hd"><div><p class="s">${act || did.length ? 'Heute' : now ? 'Heute dran' : up?.d ? 'Heute ist Ruhetag. Als Nächstes' : 'Als Nächstes'}</p><h2>${title}</h2><p class="s">${sub}</p></div>${dayMark(act || did.length ? null : next)}</div>
  <button class="week" data-a="cal" aria-label="${n} von ${weekGoal()} Trainings diese Woche. Kalender öffnen">${weekDots()}</button>${act ? `<button class="b go w" data-a="resume">Training fortsetzen</button>` : `<button class="b go w" data-a="${next ? 'startday' : 'startfree'}" ${next ? `data-d="${next.id}"` : ''}>${did.length ? 'Noch ein Training' : now || !up?.d ? 'Training starten' : 'Heute vorziehen'}</button>`}</div>
  ${coachCard()}${tuneCard()}${simple() && !team() ? '' : teamCard()}${growCard()}
  ${tips.length ? `<section><h2>Empfehlungen für heute</h2><div class="tips">${tips.map(tipBox).join('')}</div></section>` : ''}
  ${focusCard()}${simple() ? '' : tipCard()}
  ${p.quiet ? '' : todayPlan()}
  <section><div class="hd"><h2>Dein Tag</h2>${source() && Store.mode !== 'demo' ? `<button class="t" data-a="health">${p.watch ? (Watch.state === 'einrichten' || Watch.state === 'fehler' ? 'Uhr prüfen' : 'Uhr verbunden') : 'Uhr verbinden'}</button>` : ''}</div><div class="bento">
    ${p.quiet ? '' : `<div class="tile wide" style="min-height:0;gap:14px"><div class="hd"><span class="k">${ic('food')}Nährwerte</span><button class="rnd" data-a="addfood" data-date="${today()}" aria-label="Essen eintragen">${ic('plus')}</button></div>${macroBars(s, t)}</div>`}
    ${waterTile(today())}
    <button class="tile" data-a="health"><span class="k">${ic('moon')}Schlaf</span><span><b ${d.sleep ? '' : 'class="em"'}>${d.sleep ? Core.fmtMin(d.sleep) : 'Eintragen'}</b>${track(d.sleep || 0, p.sleepGoal || 480)}</span></button>
    ${p.quiet ? '' : `<button class="tile wide" style="min-height:0;grid-template-columns:auto 1fr;gap:20px;align-items:center" data-a="weigh"><span><span class="k">${ic('scale')}Gewicht</span><b>${nf(lastKg())} <small>kg</small></b></span>${spark(Object.keys(D.days).filter(k => D.days[k].kg).sort().slice(-20).map(k => D.days[k].kg))}</button>`}</div></section></main>`;
};
const macroBars = (s, t) => `<div class="mac">${[['p', 'Eiweiß'], ['c', 'Kohlenhydrate'], ['f', 'Fett']].map(([k, l]) => `<div><span class="s">${l}</span><span><b>${Math.round(s[k])}</b> <small>/ ${t[k]} g</small></span>${track(s[k], t[k], 'acc')}</div>`).join('')}</div>`;
const waterTile = d => { const w = day(d).water || 0; return `<div class="tile"><span class="fill" style="height:${pct(w, 2500)}%"></span><div class="hd"><span class="k">${ic('drop')}Wasser</span></div><div class="hd"><b>${nf(w / 1000, 2)} <small>l</small></b><button class="rnd" data-a="water" data-date="${d}" data-n="250" aria-label="250 ml mehr">${ic('plus')}</button></div></div>`; };
const tipBox = x => `<div class="tip"><div class="hd"><h3>${esc(x.t)}</h3><button class="icb" style="margin:-10px" data-a="hidetip" data-id="${x.id}" aria-label="Hinweis ausblenden">${ic('x')}</button></div><p>${esc(x.b)}</p>${x.l ? `<button class="t" data-a="tip_${x.a}" data-d="${x.d || ''}" data-m="${x.m || ''}" data-x="${esc(x.x || '')}">${esc(x.l)}</button>` : ''}</div>`;
const water = d => `<div class="panel water"><img class="fi" src="img/wasser.webp" width="44" height="44" alt=""><div class="g"><b>${nf((day(d).water || 0) / 1000, 2)} l</b> <small>von 2,5 l Wasser</small>${track(day(d).water || 0, 2500, 'acc')}</div><button class="rnd" data-a="water" data-date="${d}" data-n="-250" aria-label="250 ml weniger">${ic('minus')}</button><button class="rnd" data-a="water" data-date="${d}" data-n="250" aria-label="250 ml mehr">${ic('plus')}</button></div>`;
A.water = d => { setDay(d.date, { water: Math.max(0, (day(d.date).water || 0) + +d.n) }); render(1); };
A.hidetip = d => { const old = day(today()).hide || []; setDay(today(), { hide: [...old, d.id] }); render(1); toast('Hinweis für heute ausgeblendet', () => { setDay(today(), { hide: old }); render(1); }); };
A.tip_startlight = () => { const n = nextLift(plan()); if (!n) return A.startfree(); startWorkout({ ...clone(n), ex: n.ex.map(e => ({ ...e, sets: Math.max(1, e.sets - 1) })) }); };
A.tip_kcal = d => { const t = goalT(), k = t.kcal + +d.d, old = prof().own; saveProfile({ own: { kcal: k, p: t.p, f: t.f, c: Math.max(50, Math.round((k - t.p * 4 - t.f * 9) / 20) * 5) } }); setDay(today(), { hide: [...(day(today()).hide || []), 'fast', 'slow', 'bulk'] }); render(1); toast(`Neues Ziel: ${nf(k, 0)} kcal am Tag`, () => { saveProfile({ own: old || null }); render(1); }); };
A.tip_proteinrecipes = () => { S.tab = 'rezepte'; S.rec = 'rezepte'; S.rtag = 'Eiweißreich'; render(); };
A.tip_exercise = d => A.exinfo({ id: d.x });
A.tip_addmuscle = d => pickExercise(e => { const ps = clone(plans()), pl = ps.list.find(p => p.id === plan().id), nx = nextLift(pl), dd = pl.days.find(x => x.id === nx?.id); if (!dd) return toast('In deinem Plan ist kein Krafttag.'); dd.ex.push({ id: e.id, sets: 3, lo: 8, hi: 12, rest: 90 }); Store.put('main', 'plans', ps); closeSheet(); render(1); toast(`${e.name} ist jetzt in „${dd.name}“`); }, d.m);
const saveProfile = patch => Store.put('main', 'profile', { ...clone(prof()), ...patch });

/* ---------- Schlaf, Schritte, Gewicht ---------- */
A.health = (d = {}) => {
  const dt = d.date || today(), x = day(dt), h = x.sleep ? Math.floor(x.sleep / 60) : '', m = x.sleep ? x.sleep % 60 : '';
  openSheet('Schlaf und Schritte', `<div id="watchbox">${watchHtml()}</div><form data-s="savehealth" class="sb" style="padding:0"><label>Tag<input type="date" name="date" id="h-date" max="${today()}" value="${dt}" data-i="hdate"></label>
  <div class="lab">Geschlafen<div class="f2"><label class="s">Stunden<input id="h-h" name="h" inputmode="numeric" value="${h}" placeholder="7"></label><label class="s">Minuten<input id="h-m" name="m" inputmode="numeric" value="${m}" placeholder="30"></label></div></div>
  <label>Schritte<input id="h-s" name="steps" inputmode="numeric" value="${x.steps ?? ''}" placeholder="8.000"></label><button class="b w">Speichern</button></form>
  <details><summary>Mehrere Tage aus der Uhr-App einfügen</summary><form data-s="pastehealth" class="sb" style="padding:0"><p class="s">Eine Zeile je Tag, zum Beispiel aus einem CSV-Export: Datum, Schritte, Schlaf.</p><label>Werte<textarea id="h-paste" name="t" placeholder="20.12. 8.421 Schritte, 7 h 15&#10;19.12. 10.233 Schritte, 6 h 40"></textarea></label><button class="b l">Werte übernehmen</button></form></details>`);
};
I.hdate = (_, el) => el.value && A.health({ date: el.value });
A.savehealth = f => {
  const h = Core.num(f.h), m = Core.num(f.m), st = f.steps.replace(/[.\s]/g, ''), sl = h == null && m == null ? null : (h || 0) * 60 + (m || 0);
  if (sl > 1080 || (st && !(+st >= 0 && +st < 120001))) return toast('Bitte prüfe die Werte. So viel ist an einem Tag nicht möglich.');
  const dt = f.date || today(), old = day(dt), steps = st === '' ? null : Math.round(+st), src = { ...(old.src || {}) }; if ((old.sleep ?? null) !== sl) delete src.sleep; if ((old.steps ?? null) !== steps) delete src.steps;
  setDay(dt, { sleep: sl, steps, src }); closeSheet(); render(1); toast('Schlaf und Schritte gespeichert');
};
A.pastehealth = f => { const r = Core.parseHealth(f.t), k = Object.keys(r); if (!k.length) return toast('Darin habe ich keine Schritte und keinen Schlaf erkannt.'); for (const d of k) { const src = { ...(day(d).src || {}) }; for (const x in r[d]) delete src[x]; setDay(d, { ...r[d], src }); } closeSheet(); render(1); toast(k.length === 1 ? 'Ein Tag übernommen' : `${k.length} Tage übernommen`); };
A.weigh = () => openSheet('Körperwerte', `<form data-s="saveweigh" class="sb" style="padding:0"><label>Tag<input type="date" id="w-date" name="date" max="${today()}" value="${today()}"></label><div class="f2"><label>Gewicht in kg<input id="w-kg" name="kg" inputmode="decimal" value="${day(today()).kg ? nf(day(today()).kg) : ''}" placeholder="${nf(lastKg())}"></label><label>Bauchumfang in cm<input id="w-waist" name="waist" inputmode="decimal" value="${day(today()).waist || ''}" placeholder="optional"></label></div><p class="s">Am besten morgens vor dem Frühstück. Einzelne Tage schwanken, der Verlauf zählt.</p><button class="b w">Speichern</button></form>`);
A.saveweigh = f => {
  const kg = Core.num(f.kg), wa = Core.num(f.waist); if (kg == null && wa == null) return toast('Trag mindestens einen Wert ein.');
  if ((kg != null && (kg < 30 || kg > 350)) || (wa != null && (wa < 40 || wa > 250))) return toast('Bitte prüfe den Wert.');
  const dt = f.date || today(); setDay(dt, { ...(kg != null && { kg: Core.r1(kg) }), ...(wa != null && { waist: Core.r1(wa) }) }); if (kg != null && dt === today()) saveProfile({ kg: Core.r1(kg) }); closeSheet(); render(1); toast('Körperwerte gespeichert');
};

/* ---------- Training ---------- */
V.training = () => head('Training', '', seg('train', simple() ? [['plan', 'Plan'], ['verlauf', 'Verlauf']] : [['plan', 'Plan'], ['cardio', 'Cardio'], ['mob', 'Mobility'], ['uebungen', 'Übungen'], ['verlauf', 'Verlauf']])) + `<main class="wrap">${{ plan: vPlan, cardio: vCardio, mob: vMob, uebungen: vEx, verlauf: vHist }[simple() && S.train !== 'verlauf' ? 'plan' : S.train]()}${moreBtn()}</main>`;
const exLine = e => { const x = exBy(e.id); return `${esc(x?.name || 'Gelöschte Übung')}`; };
function vPlan() {
  const p = plan();
  if (!p) return `<div class="empty"><h2>Noch kein Plan</h2><p>Lass dir einen Plan empfehlen oder trag deinen eigenen ein.</p><button class="b" data-a="newplan">Plan anlegen</button><button class="t" data-a="startfree">Ohne Plan trainieren</button></div>`;
  const at = i => prof().times?.[i] ? ', ' + prof().times[i] : '', on = d => { const l = calFix() ? WD.flatMap((_, i) => baseId(Core.addDays(wkOf(), i)) === d.id ? [WD[i] + at(i)] : []) : []; return l.length ? und(l) : calFix() ? 'Noch keinem Tag zugeordnet' : 'Im Wechsel'; };
  return `${vCal()}
  <section><div class="hd"><h2>${esc(p.name)}</h2><button class="t" data-a="editplan" data-id="${p.id}">Bearbeiten</button></div>
  ${p.days.length ? `<div class="list">${p.days.map(d => `<div class="row"><button class="g" data-a="dayinfo" data-d="${d.id}"><b>${esc(d.name)}</b><span class="s">${on(d)}</span><span class="s clip">${d.kind ? dayLine(d) : d.ex.map(exLine).join(', ')}</span></button><button class="rnd play" data-a="startday" data-d="${d.id}" aria-label="${esc(d.name)} starten">${ic('play')}</button></div>`).join('')}</div>` : ''}</section>
  ${simple() ? '' : vTune()}
  <div class="btns"><button class="b l" data-a="startfree">Freies Training</button><button class="b l" data-a="newplan">${ic('plus')}Neuer Plan</button></div>
  ${plans().list.length > 1 ? `<section><h2>Deine anderen Pläne</h2><div class="list">${plans().list.filter(x => x.id !== p.id).map(x => `<div class="row"><div class="g"><b>${esc(x.name)}</b><span class="s">${x.days.length} Trainingstage</span></div><button class="t" data-a="useplan" data-id="${x.id}">Verwenden</button><button class="icb" data-a="delplan" data-id="${x.id}" aria-label="${esc(x.name)} löschen">${ic('trash')}</button></div>`).join('')}</div></section>` : ''}`;
}
A.dayinfo = d => { const x = plan().days.find(y => y.id === d.d); if (x.kind) return flowInfo(x); openSheet(x.name, `<p class="s">${dayLine(x)}${x.warm ? `, davon ${x.warm} zum Aufwärmen` : ''}</p><div class="list">${x.ex.map(e => `<button class="row" data-a="exinfo" data-id="${e.id}"><span class="g"><b>${exLine(e)}</b><span class="s">${e.sets} × ${e.lo === e.hi ? e.lo : `${e.lo} bis ${e.hi}`} Wdh., ${e.rest} s Pause</span></span>${ic('right')}</button>`).join('')}</div><button class="b w" data-a="startday" data-d="${x.id}">Training starten</button>`); };
A.useplan = d => { const ps = clone(plans()); ps.active = d.id; ps.list.find(p => p.id === d.id).from = today(); Store.put('main', 'plans', ps); render(); toast('Plan gewechselt'); };
A.delplan = d => { const old = clone(plans()); Store.put('main', 'plans', { ...old, list: old.list.filter(p => p.id !== d.id) }); render(1); toast('Plan gelöscht', () => { Store.put('main', 'plans', old); render(1); }); };

const muscleChips = (sel, act) => `<div class="chips"><button class="chip" data-a="${act}" data-m="" aria-pressed="${!sel}">Alle</button>${Object.entries(MUSCLES).map(([k, l]) => `<button class="chip" data-a="${act}" data-m="${k}" aria-pressed="${sel === k}">${l}</button>`).join('')}</div>`;
const exFilter = (q, m) => allEx().filter(e => (!m || e.m === m || e.sec?.includes(m)) && (!q || Core.norm(e.name + EQUIP[e.eq] + MUSCLES[e.m]).includes(Core.norm(q)))).sort((a, b) => (b.m === m) - (a.m === m) || a.name.localeCompare(b.name, 'de'));
const exRows = (list, act) => list.length ? list.map(e => `<button class="row" data-a="${act}" data-id="${e.id}"><span class="g"><b>${esc(e.name)}</b><span class="s">${MUSCLES[e.m]}, ${EQUIP[e.eq]}</span></span>${ic(act === 'exinfo' ? 'right' : 'plus')}</button>`).join('') : `<div class="empty"><p>Keine Übung gefunden.</p></div>`;
function vEx() { return `<section><input id="exq" type="search" data-i="exq" value="${esc(S.exq)}" placeholder="Übung suchen" aria-label="Übung suchen">${muscleChips(S.exm, 'exm')}<div class="list" id="exlist">${exRows(exFilter(S.exq, S.exm), 'exinfo')}</div><button class="b l" data-a="newex">${ic('plus')}Eigene Übung anlegen</button></section>`; }
I.exq = (_, el) => { S.exq = el.value; $('#exlist').innerHTML = exRows(exFilter(S.exq, S.exm), 'exinfo'); };
A.exm = d => { S.exm = d.m; render(1); };

let pick = null;
function pickExercise(cb, m = '', back = null) {
  pick = { cb, m, q: '', back };
  openSheet('Übung wählen', `<input id="pq" type="search" data-i="pq" placeholder="Übung suchen" aria-label="Übung suchen"><div id="pchips">${muscleChips(m, 'pm')}</div><div class="list" id="plist">${exRows(exFilter('', m), 'picked')}</div><button class="b l" data-a="newex" data-p="1">${ic('plus')}Eigene Übung anlegen</button>`, { back });
}
// Findet die Suche im gewählten Muskel nichts, sucht sie überall
const pickDraw = () => { const l = exFilter(pick.q, pick.m); $('#plist').innerHTML = exRows(l.length || !pick.q ? l : exFilter(pick.q, ''), 'picked'); };
I.pq = (_, el) => { pick.q = el.value; pickDraw(); };
A.pm = d => { pick.m = d.m; $('#pchips').innerHTML = muscleChips(pick.m, 'pm'); pickDraw(); };
A.picked = d => pick.cb(exBy(d.id));
A.newex = d => { const p = d.p ? pick : null; pick = p; openSheet('Eigene Übung', `<form data-s="saveex" class="sb" style="padding:0"><label>Name<input id="nx-n" name="name" required maxlength="60" value="${esc(p?.q || '')}"></label><label>Hauptmuskel<select id="nx-m" name="m">${Object.entries(MUSCLES).map(([k, l]) => `<option value="${k}" ${p?.m === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label>Gerät<select id="nx-e" name="eq">${Object.entries(EQUIP).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label><label>Hinweis zur Ausführung<textarea id="nx-c" name="cue" placeholder="optional"></textarea></label><button class="b w">Übung speichern</button></form>`); };
A.saveex = f => { const e = { id: uid('x'), name: f.name.trim(), m: f.m, sec: [], eq: f.eq, inc: { lh: 2.5, kh: 2, ma: 2.5, ka: 2.5, kg: 0 }[f.eq], cue: f.cue.trim(), own: true }; if (!e.name) return; Store.put('main', 'exercises', { list: [...(clone(D.main.exercises?.list || [])), e] }); if (pick) { const c = pick.cb; pick = null; return c(e); } closeSheet(); render(1); toast('Übung gespeichert'); };
A.exinfo = d => {
  const e = exBy(d.id); if (!e) return; const h = Core.history(strength(), e.id), rep = !h.some(x => x.e1 > 0), best = h.length ? h.reduce((a, b) => (rep ? b.reps > a.reps : b.e1 > a.e1) ? b : a) : null;
  openSheet(e.name, `<p class="s">${MUSCLES[e.m]}${e.sec?.length ? `, dazu ${e.sec.map(s => MUSCLES[s]).join(' und ')}` : ''}. ${EQUIP[e.eq]}.</p>${e.cue ? `<p>${esc(e.cue)}</p>` : ''}
  ${h.length ? `<div class="stats" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div><b>${rep ? best.reps + ' Wdh.' : `${nf(best.best.w)} × ${best.best.r}`}</b><small>Bestwert, ${dShort(best.date)}</small></div>${rep ? '' : `<div><b>${nf(best.e1)} kg</b><small>geschätztes Maximum</small></div>`}</div>${h.length > 1 ? chart('exch', lineChart(h.map(x => ({ date: x.date, y: rep ? x.reps : x.e1, t: rep ? '' : `${nf(x.best.w)} × ${x.best.r}` })), { unit: rep ? 'Wdh.' : 'kg' })) : ''}` : '<p class="s">Nach dem ersten Training siehst du hier deinen Verlauf.</p>'}
  ${e.own ? `<button class="t" data-a="delex" data-id="${e.id}">${ic('trash')}Übung löschen</button>` : ''}`);
};
A.delex = d => { const old = clone(D.main.exercises); Store.put('main', 'exercises', { list: old.list.filter(e => e.id !== d.id) }); closeSheet(); render(1); toast('Übung gelöscht', () => { Store.put('main', 'exercises', old); render(1); }); };

function vHist() {
  const w = workouts(); if (!w.length) return `<div class="empty"><h2>Noch kein Training</h2><p>Hier sammeln sich deine Einheiten mit Sätzen, Gewichten und Bestwerten.</p><button class="b" data-a="tab" data-v="heute">Erstes Training starten</button></div>`;
  const g = {}; for (const x of w.slice(0, S.hn || 30)) (g[x.date.slice(0, 7)] ||= []).push(x);
  return Object.entries(g).map(([m, l]) => `<section><h2>${Core.parse(m + '-01').toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</h2><div class="list">${l.map(x => `<button class="row" data-a="winfo" data-id="${x.id}"><span class="g"><b>${esc(x.name)}</b><span class="s">${dRel(x.date)}, ${Math.max(1, Math.round((x.end - x.start) / 6e4))} Minuten${x.ex ? `, ${Core.setCount(x)} Sätze` : x.km ? `, ${nf(x.km, 2)} km` : ''}</span></span>${x.ex && Core.volume(x) ? `<span class="r">${nf(Core.volume(x) / 1000)} t</span>` : ''}${ic('right')}</button>`).join('')}</div></section>`).join('') + (w.length > (S.hn || 30) ? `<button class="b l" data-a="morehist">Ältere anzeigen</button>` : '');
}
A.morehist = () => { S.hn = (S.hn || 30) + 50; render(1); };
A.winfo = d => {
  const w = D.workouts[d.id], pr = w.ex ? Core.records(strength(), w) : [];
  openSheet(w.name, `<p class="s">${dLong(w.date)}, ${Math.max(1, Math.round((w.end - w.start) / 6e4))} Minuten</p>${w.ex ? `<div class="list">${w.ex.map(e => `<div class="row"><div class="g"><b>${exLine(e)}${pr.some(r => r.id === e.id) ? ' <span style="color:var(--red)">Bestwert</span>' : ''}</b><span class="s">${e.sets.filter(s => s.done).map(s => `${s.warm ? 'Aufwärmen ' : ''}${s.w ? nf(s.w) + ' × ' : ''}${s.r}`).join(', ')}</span></div></div>`).join('')}</div>` : `<p>${w.km ? nf(w.km, 2) + ' km' : ''}</p>`}${w.note ? `<p>${esc(w.note)}</p>` : ''}
  <div class="btns">${w.ex ? `<button class="b l" data-a="editw" data-id="${w.id}">Bearbeiten</button><button class="b l" data-a="againw" data-id="${w.id}">Nochmal trainieren</button>` : ''}</div><button class="t" data-a="delw" data-id="${w.id}">${ic('trash')}Training löschen</button>`);
};
A.delw = d => { const old = clone(D.workouts[d.id]); Store.put('workouts', d.id, null); closeSheet(); render(1); toast('Training gelöscht', () => { Store.put('workouts', d.id, old); render(1); }); };
A.cardio = () => openSheet('Ausdauer eintragen', `<form data-s="savecardio" class="sb" style="padding:0"><label>Sportart<select id="c-k" name="kind">${CARDIO.map(c => `<option>${c}</option>`).join('')}</select></label><label>Tag<input type="date" id="c-d" name="date" max="${today()}" value="${today()}"></label><div class="f2"><label>Dauer in Minuten<input id="c-m" name="min" inputmode="numeric" required></label><label>Strecke in km<input id="c-km" name="km" inputmode="decimal" placeholder="optional"></label></div><button class="b w">Speichern</button></form>`);
A.savecardio = f => { const m = Core.num(f.min), km = Core.num(f.km); if (!(m > 0 && m < 1440)) return toast('Trag die Dauer in Minuten ein.'); const dt = f.date || today(), end = dt === today() ? Date.now() : Core.parse(dt).setHours(18), id = uid('w'); Store.put('workouts', id, { id, date: dt, start: end - m * 6e4, end, name: f.kind, cardio: true, ...(km > 0 && { km }) }); closeSheet(); render(1); toast(`${f.kind} gespeichert`); };

/* ---------- Plan anlegen und bearbeiten ---------- */
A.newplan = () => {
  const rec = TEMPLATES.find(t => t.id === Core.recommendTemplate(prof()));
  openSheet('Neuer Plan', `<div class="panel" hidden><h3>Empfehlung: ${esc(rec.name)}</h3><p class="s">Unverbindlich, kein ärztlicher Rat.</p><p>${esc(rec.why)} Passt zu deinem Ziel „${Core.GOALS[prof().goal]}“ und ${prof().days} Tagen pro Woche.</p><button class="b" data-a="usetpl" data-id="${rec.id}">Diesen Plan nehmen</button></div>
  <button class="b w" data-a="gen">Plan nach deinen Vorgaben erstellen</button><div class="pick"><button data-a="blankplan">Selbst zusammenstellen${ic('right')}</button><button data-a="pasteplan">Plan als Text einfügen${ic('right')}</button>${sample ? `<button data-a="aiplan">Wunsch beschreiben, Claude baut den Plan${ic('right')}</button>` : ''}</div>
  <section><h2>Fertige Vorlagen</h2><div class="list">${[rec, ...TEMPLATES.filter(t => t !== rec)].map(t => `<button class="row" data-a="usetpl" data-id="${t.id}"><span class="g"><b>${t.name}</b><span class="s">${t.why}</span></span>${ic('right')}</button>`).join('')}</div></section>`);
};
let draft = null;
A.usetpl = d => editPlan(Core.buildPlan(d.id, prof().goal));
A.blankplan = () => editPlan({ id: uid('p'), name: 'Mein Plan', days: [{ id: uid('d'), name: 'Tag 1', ex: [] }] });
A.editplan = d => editPlan(clone(plans().list.find(p => p.id === d.id)));
A.pasteplan = () => openSheet('Plan als Text', `<form data-s="parseplan" class="sb" style="padding:0"><p>Schreib den Trainingstag in eine Zeile und darunter die Übungen mit Sätzen und Wiederholungen.</p><label>Dein Plan<textarea id="pp" name="t" style="min-height:240px" placeholder="Push&#10;Bankdrücken 4x6-8&#10;Seitheben 3x12-15&#10;&#10;Pull&#10;Klimmzüge 4x8&#10;Langhantelrudern 3x8-10"></textarea></label><button class="b w">Plan übernehmen</button></form>`, { back: A.newplan });
function toPlan(days, name) {
  const own = [], conv = days.map(d => ({ id: uid('d'), name: d.name, ex: d.ex.map(e => { let id = e.id; if (!id) { let o = own.find(x => x.name === e.name); if (!o) own.push(o = { id: uid('x'), name: e.name.slice(0, 60), m: guessMuscle(e.name), sec: [], eq: 'ma', inc: 2.5, cue: '', own: true }); id = o.id; } return { id, sets: e.sets, lo: e.lo, hi: e.hi, rest: e.rest }; }) }));
  if (own.length) Store.put('main', 'exercises', { list: [...clone(D.main.exercises?.list || []), ...own] });
  return { plan: { id: uid('p'), name, days: conv }, own };
}
const guessMuscle = n => { n = Core.norm(n); return [['bein|squat|knie|quad', 'quad'], ['curl|biz', 'bizeps'], ['triz|dip', 'trizeps'], ['brust|press|flieg|drueck', 'brust'], ['schulter|seit', 'schulter'], ['wad|calf', 'waden'], ['bauch|core|crunch', 'bauch'], ['po|glut|gesaess|huef', 'glutes']].find(([r]) => new RegExp(r).test(n))?.[1] || 'ruecken'; };
A.parseplan = f => { const d = Core.parsePlan(f.t, allEx()); if (!d.length) return toast('Ich habe keine Übung mit Sätzen erkannt, zum Beispiel „Bankdrücken 4x8“.'); const r = toPlan(d, 'Mein Plan'); editPlan(r.plan); if (r.own.length) toast(r.own.length === 1 ? `„${r.own[0].name}“ ist als eigene Übung angelegt` : `${r.own.length} eigene Übungen angelegt`); };

function editPlan(p) { draft = p; if (p.week) p.n0 ??= p.days.length; closeSheet(); drawPlan(); }
function drawPlan(keep) {
  const o = $('#over'), y = o.scrollTop; o.hidden = false; document.body.style.overflow = 'hidden';
  o.innerHTML = `<div class="obar"><div class="wrap"><button class="icb" data-a="planx" aria-label="Schließen ohne zu speichern">${ic('x')}</button><h2>Plan bearbeiten</h2><button class="b" data-a="saveplan">Speichern</button></div></div>
  <div class="wrap obody"><label>Name des Plans<input id="pl-n" data-i="pln" value="${esc(draft.name)}" maxlength="60"></label>
  ${draft.days.map((d, i) => d.kind ? kindEdit(d, i) : `<div class="panel"><div class="hd" style="flex-wrap:nowrap"><input id="pd-${d.id}" data-i="pdn" data-n="${i}" value="${esc(d.name)}" aria-label="Name des Trainingstags" style="font-weight:800" maxlength="40">${draft.days.length > 1 ? `<button class="icb" data-a="pddel" data-n="${i}" aria-label="${esc(d.name)} entfernen">${ic('trash')}</button>` : ''}</div>
    <div class="list">${d.ex.map((e, j) => `<div style="padding:12px 0;display:grid;gap:10px"><div class="hd" style="flex-wrap:nowrap;gap:0"><b style="flex:1">${exLine(e)}</b><button class="icb" data-a="pxup" data-n="${i}" data-j="${j}" aria-label="Nach oben" ${j ? '' : 'disabled style="opacity:.25"'}>${ic('up')}</button><button class="icb" data-a="pxdel" data-n="${i}" data-j="${j}" aria-label="Übung entfernen">${ic('trash')}</button></div>
      <div class="f3" style="grid-template-columns:repeat(4,minmax(0,1fr))">${[['sets', 'Sätze'], ['lo', 'Wdh. von'], ['hi', 'bis'], ['rest', 'Pause s']].map(([k, l]) => `<label class="s">${l}<input id="px-${d.id}-${j}-${k}" data-i="pxv" data-n="${i}" data-j="${j}" data-k="${k}" inputmode="numeric" value="${e[k]}" style="text-align:center;padding:8px 4px"></label>`).join('')}</div></div>`).join('') || '<p class="s">Noch keine Übung.</p>'}</div>
    <button class="b l" style="background:var(--bg)" data-a="pxadd" data-n="${i}">${ic('plus')}Übung hinzufügen</button></div>`).join('')}
  <h3>Einheit hinzufügen</h3><div class="btns"><button class="b l" data-a="pdadd">${ic('plus')}Krafttag</button><button class="b l" data-a="pdkind" data-k="cardio">${ic('plus')}Cardio</button><button class="b l" data-a="pdkind" data-k="mob">${ic('plus')}Mobility</button></div></div>`;
  o.scrollTop = keep ? y : 0;
}
const closeOver = () => { $('#over').hidden = true; $('#over').innerHTML = ''; document.body.style.overflow = ''; };
I.pln = (_, el) => { draft.name = el.value; }; I.pdn = (d, el) => { draft.days[d.n].name = el.value; };
I.pxv = (d, el) => { const v = Math.round(Core.num(el.value)); if (v > 0) draft.days[d.n].ex[d.j][d.k] = Math.min(v, { sets: 12, lo: 200, hi: 200, rest: 900 }[d.k]); };
A.pxup = d => { const x = draft.days[d.n].ex, j = +d.j; if (!j) return; [x[j - 1], x[j]] = [x[j], x[j - 1]]; drawPlan(1); };
A.pxdel = d => { const x = draft.days[d.n].ex, [e] = x.splice(d.j, 1); drawPlan(1); toast('Übung entfernt', () => { x.splice(d.j, 0, e); drawPlan(1); }); };
A.pddel = d => { const [x] = draft.days.splice(d.n, 1); drawPlan(1); toast('Trainingstag entfernt', () => { draft.days.splice(d.n, 0, x); drawPlan(1); }); };
A.pdadd = () => { draft.days.push({ id: uid('d'), name: `Tag ${draft.days.length + 1}`, ex: [] }); drawPlan(1); $('#over').scrollTo({ top: 1e6 }); };
A.pxadd = d => pickExercise(e => { draft.days[d.n].ex.push({ id: e.id, sets: 3, lo: 8, hi: 12, rest: 90 }); closeSheet(); drawPlan(1); });
A.planx = () => { const old = draft; draft = null; closeOver(); render(1); toast('Änderungen verworfen', () => editPlan(old), 'Weiter bearbeiten'); };
A.saveplan = () => {
  draft.days = draft.days.filter(d => d.kind || d.ex.length); if (!draft.days.length) { draft.days = [{ id: uid('d'), name: 'Tag 1', ex: [] }]; drawPlan(); return toast('Füge mindestens eine Übung hinzu.'); }
  for (const d of draft.days) { d.name = d.name.trim() || 'Training'; for (const e of d.ex) if (e.lo > e.hi) [e.lo, e.hi] = [e.hi, e.lo]; }
  draft.name = draft.name.trim() || 'Mein Plan'; if (draft.week) draft.week = Math.max(1, Math.min(7, draft.week + draft.days.length - draft.n0)); delete draft.n0; const ps = clone(plans()), i = ps.list.findIndex(p => p.id === draft.id); i < 0 && (draft.from = today()), draft.cal && (draft.cal.some(x => x && !draft.days.some(y => y.id === x)) || draft.days.some(y => !(ps.list[i]?.days || []).some(z => z.id === y.id))) && delete draft.cal; i < 0 ? ps.list.push(draft) : ps.list[i] = draft; ps.active = draft.id;
  Store.put('main', 'plans', ps); draft = null; closeOver(); S.tab = 'training'; S.train = 'plan'; render(); toast('Plan gespeichert');
};

/* ---------- Profil ---------- */
A.profile = () => {
  const p = prof(), t = goalT();
  openSheet('Profil', `<div id="acc">${accBox()}</div>${p.quiet ? '' : `<button class="row panel" style="display:flex" data-a="assist"><span class="g"><b>Ernährung und Unverträglichkeiten</b><span class="s">${dietLine()}</span></span>${ic('right')}</button><button class="row panel" style="display:flex" data-a="macros"><span class="g"><b>Kalorien und Makros</b><span class="s">${nf(t.kcal, 0)} kcal, ${macLine(t)}</span></span>${ic('right')}</button>${cycCan(p) ? `<button class="row panel" style="display:flex" data-a="cycle"><span class="g"><b>Zyklus</b><span class="s">${cycNow() ? `${PH[cycNow().x.t][0]}, Woche ${cycNow().wk} von ${cycNow().x.w}` : 'Aufbau, Diät und Halten mit Zieltermin'}</span></span>${ic('right')}</button>` : ''}<button class="row panel" style="display:flex" data-a="goal"><span class="g"><b>Trainingsziel</b><span class="s">${sty().n}${evd() && evDays() >= 0 ? `, noch ${evDays()} Tage` : ''}</span></span>${ic('right')}</button><button class="row panel" style="display:flex" data-a="mate"><span class="g"><b>Kochen für zwei</b><span class="s">${mate() ? `Mit ${esc(mate().n)}, ${nf(mate().kcal, 0)} kcal` : 'Ein Gericht, zwei Ziele'}</span></span>${ic('right')}</button><button class="row panel" style="display:flex" data-a="team"><span class="g"><b>Trainingspartner</b><span class="s">${team() ? 'Euer gemeinsames Wochenziel' : 'Zusammen ein Wochenziel erreichen'}</span></span>${ic('right')}</button>`}<form data-s="saveprofile" class="sb" style="padding:0">${bodyFields(p)}
  <div class="f2"><label>Schritte am Tag<input id="pf-st" name="stepGoal" inputmode="numeric" value="${p.stepGoal || 8000}"></label><label>Schlafziel in Stunden<input id="pf-sl" name="sleepGoal" inputmode="decimal" value="${nf((p.sleepGoal || 480) / 60)}"></label></div>
  <label>Gewicht deiner Langhantel<select id="pf-bar" name="bar">${[20, 15, 10, 7.5].map(b => `<option value="${b}" ${b === (p.bar || 20) ? 'selected' : ''}>${nf(b)} kg</option>`).join('')}</select></label>
  <label class="sw">Essen, Kalorien und Gewicht ausblenden<input type="checkbox" id="pf-q" name="quiet" ${p.quiet ? 'checked' : ''}></label>
  <button class="b w foot" style="position:static">Speichern</button></form>
  <section><h2>Aussehen</h2><label class="sw">Einfacher Modus<input type="checkbox" data-i="simple" ${p.simple ? 'checked' : ''}></label><p class="s">Zeigt nur das Wichtigste. Deine Daten bleiben unverändert.</p><div class="seg" style="margin:0">${[['auto', 'Wie das Handy'], ['hell', 'Hell'], ['dunkel', 'Dunkel']].map(([v, l]) => `<button type="button" data-a="look" data-v="${v}" aria-pressed="${Look.v === v}">${l}</button>`).join('')}</div></section>
  <section><h2>Deine Daten</h2><p class="s">${Store.mode === 'db' ? 'Deine Einträge sind privat und auf jedem Gerät da, auf dem du angemeldet bist.' : Store.mode === 'demo' ? 'Beispieldaten sind aktiv.' : acc()?.user() ? 'Deine Einträge liegen auf diesem Gerät und in deinem Konto.' : 'Deine Einträge liegen nur auf diesem Gerät.' + (window.TonnovaWeb ? ' Sichere sie ab und zu, denn mit der App werden auch sie gelöscht. <a href="datenschutz/" target="_blank" rel="noopener">Datenschutz</a>' : '')}</p>
  <div class="btns"><button class="b l" data-a="export">Daten sichern</button><label class="b l" style="cursor:pointer">Sicherung laden<input type="file" id="imp" accept=".json,application/json" data-i="import" hidden></label></div>
  ${Store.mode === 'demo' ? '<button class="b l" data-a="demooff">Beispieldaten beenden</button>' : '<button class="b l" data-a="demoon">Mit Beispieldaten ansehen</button>'}
  ${Store.mode === 'demo' ? '' : '<button class="b l" data-a="restart">Neu starten oder zurücksetzen</button>'}<claude-share></claude-share></section>
  <button class="b l w" data-a="fb">Feedback geben</button>
  ${acc() && Store.mode !== 'demo' ? '<button class="b l w" data-a="logout">Abmelden</button>' : ''}
  <p class="s">Alle Pläne, Ziele und Hinweise in Tonnova sind unverbindliche Empfehlungen und kein ärztlicher Rat. Die App erkennt und behandelt keine Krankheiten. Kalorien nach Mifflin-St Jeor und Maximalkraft nach Epley sind Schätzungen. Sprich bei Beschwerden, Vorerkrankungen oder in der Schwangerschaft vorher mit deiner Ärztin oder deinem Arzt.</p><p class="s">Nährwerte: Max Rubner-Institut (2025), Bundeslebensmittelschlüssel 4.0, CC BY 4.0, dazu eigene Richtwerte. Markenprodukte: Open Food Facts, ODbL. Bilder: Microsoft Fluent Emoji, MIT. <a href="lizenzen/" target="_blank" rel="noopener">Lizenzen</a></p>`);
};
const dietLine = () => { const o = D.main.diet; if (!o) return 'Noch nichts angegeben'; return esc([Meal.DIET[o.diet]?.[0], ...(o.al || []).map(a => 'ohne ' + Meal.ALLERGY[a][0]), ...(o.co || []).map(c => Meal.COND[c].n)].join(', ')); };
A.look = (d, b) => { Look.set(d.v); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
const readBody = f => { const o = { goal: STYLES[f.style]?.goal || f.goal, ...(STYLES[f.style] && { style: f.style }), sex: f.sex, age: Math.round(Core.num(f.age)), cm: Math.round(Core.num(f.cm)), kg: Core.r1(Core.num(f.kg)), act: +f.act, days: +f.days, eq: f.eq }; if (!(o.age >= 14 && o.age < 100)) return 'Bitte gib ein Alter zwischen 14 und 99 an.'; if (!(o.cm >= 120 && o.cm <= 230)) return 'Bitte prüfe die Größe in Zentimetern.'; if (!(o.kg >= 35 && o.kg <= 300)) return 'Bitte prüfe das Gewicht in Kilogramm.'; return o; };
A.saveprofile = f => {
  const o = readBody(f); if (typeof o === 'string') return toast(o);
  const t = Core.targets({ ...prof(), ...o }), own = prof().own || null; if (own && own.kcal < t.bmr) return toast(`Dein eigenes Kalorienziel liegt jetzt unter deinem Grundumsatz von ${nf(t.bmr, 0)} kcal. Ändere es zuerst unter „Kalorien und Makros“.`); if (o.days !== prof().days && plan()?.week) { const ps = clone(plans()); delete ps.list.find(x => x.id === plan().id).week; Store.put('main', 'plans', ps); }
  const re = plan()?.auto && (o.days !== prof().days || o.eq !== prof().eq);
  saveProfile({ ...o, own, quiet: !!f.quiet, stepGoal: Math.max(1000, Math.round(Core.num(f.stepGoal.replace(/\./g, '')) || 8000)), sleepGoal: Math.min(720, Math.max(300, Math.round((Core.num(f.sleepGoal) || 8) * 60))), bar: +f.bar }); closeSheet(); render(1); re ? toast('Profil gespeichert. Trainingsplan neu abstimmen?', () => { A.gen(); A.gmake(); }, 'Ja') : toast('Profil gespeichert');
};
A.export = async () => { const data = JSON.stringify({ app: 'tonnova', v: 1, data: D }, null, 1); if (window.TonnovaNative?.real) return window.TonnovaNative.share(`tonnova-${today()}.json`, data); if (downloads) { try { await downloads.save({ filename: `tonnova-${today()}.json`, data }); return; } catch (e) { if (/declin|cancel|abort/i.test(e?.code || '')) return; } } try { await navigator.clipboard.writeText(data); toast('Daten als Text kopiert. Füge sie in eine Notiz ein.'); } catch { toast('Sichern ist in dieser Ansicht nicht möglich.'); } };
I.import = async (_, el) => { try { const j = JSON.parse(await el.files[0].text()); if (!['tonnova', 'eisenzeit'].includes(j.app)) throw 0; let n = 0; for (const k of ['main', 'workouts', 'days', 'foods', 'recipes']) for (const [id, v] of Object.entries(j.data[k] || {})) if (v && typeof v === 'object' && /^[\w.-]{1,80}$/.test(id)) { Store.put(k, id, v, 50 * n); n++; } closeSheet(); render(); toast(`${n} Einträge geladen`); } catch { toast('Das ist keine Sicherung aus dieser App.'); } };
A.restart = () => openSheet('Neu starten', `<div class="panel"><h3>Neu einrichten</h3><p>Du wählst Ziel, Trainingsplan und Ernährung noch einmal von vorn.</p><p class="s">Trainings, Gewicht, Tagebuch, Fotos und alte Trainingspläne bleiben erhalten.</p><button class="b" data-a="redo">Neu einrichten</button></div><div class="panel"><h3>Alte Einträge löschen</h3><p>Entfernt Gewichte oder Trainings vor einem Tag, zum Beispiel aus der Probezeit.</p><button class="b l" data-a="old">Auswählen</button></div><div class="panel"><h3>Alles zurücksetzen</h3><p>Löscht alles und beginnt wie beim ersten Öffnen.</p><button class="b l" data-a="wipe1">Alles zurücksetzen</button><div id="wipe"></div></div>`, { back: A.profile });
// Alte Einträge vor einem Tag entfernen, Profil und Pläne bleiben
let OLD = null;
const oldDays = () => Object.keys(D.days).filter(k => k < OLD.d && (D.days[k].kg || D.days[k].waist)), oldWs = () => Object.entries(D.workouts).filter(([, w]) => w.date < OLD.d).map(([id]) => id);
A.old = () => { OLD = { d: today(), kg: true, tr: false }; drawOld(); };
function drawOld() { const a = oldDays().length, b = oldWs().length, n = (OLD.kg ? a : 0) + (OLD.tr ? b : 0); openSheet('Alte Einträge löschen', `<label>Alles vor diesem Tag<input type="date" data-i="oldd" value="${OLD.d}" max="${today()}"></label><label class="sw"><span>Körpergewicht und Bauchumfang<br><small class="s">${a} ${a === 1 ? 'Eintrag' : 'Einträge'}</small></span><input type="checkbox" data-i="oldk" data-k="kg" ${OLD.kg ? 'checked' : ''}></label><label class="sw"><span>Trainings mit allen Gewichten<br><small class="s">${b} ${b === 1 ? 'Einheit' : 'Einheiten'}, auch Cardio und Mobility</small></span><input type="checkbox" data-i="oldk" data-k="tr" ${OLD.tr ? 'checked' : ''}></label><p class="s">Einträge ab dem gewählten Tag, dein Profil, deine Pläne und dein Essen bleiben.</p><button class="b w" data-a="oldgo" ${n ? '' : 'disabled'}>${n ? `${n} ${n === 1 ? 'Eintrag' : 'Einträge'} löschen` : 'Nichts zu löschen'}</button>`, { back: A.restart }); }
I.oldd = (_, el) => { if (/^\d{4}-\d\d-\d\d$/.test(el.value) && el.value <= today()) { OLD.d = el.value; drawOld(); } }; I.oldk = (d, el) => { OLD[d.k] = el.checked; drawOld(); };
A.oldgo = () => {
  const undo = []; let n = 0; const put = (k, id, v) => { undo.push([k, id, clone(D[k][id])]); Store.put(k, id, v, 50 * n++); };
  if (OLD.kg) for (const id of oldDays()) { const v = clone(D.days[id]); delete v.kg; delete v.waist; put('days', id, Object.keys(v).length ? v : null); }
  if (OLD.tr) { for (const id of oldWs()) put('workouts', id, null); if (plan()?.from && plan().from < OLD.d) { const ps = clone(plans()); ps.list.find(x => x.id === plan().id).from = OLD.d; put('main', 'plans', ps); } }
  closeSheet(); render(1); toast('Alte Einträge gelöscht', () => { undo.forEach(([k, id, v], i) => Store.put(k, id, v, 50 * i)); render(1); });
};
// Neu einrichten: Bis zum Schluss ändert sich nichts, Abbrechen ist jederzeit möglich
A.redo = () => { if (D.main.active || FW) return toast('Beende zuerst dein laufendes Training.'); closeSheet(); S.redo = true; WZ = null; ready = null; WY = { train: 'auto', essen: 'auto', ziel: 'auto' }; render(); scrollTo(0, 0); };
A.redox = () => { S.redo = false; WZ = null; ready = null; try { localStorage.removeItem('eisenzeit:entwurf'); } catch {} S.tab = 'heute'; render(); toast('Alles bleibt, wie es war'); };
A.wipe1 = () => { $('#wipe').innerHTML = `<div class="panel"><p><b>Wirklich alles löschen?</b> Trainings, Essen, Körperwerte, Fotos, Pläne und dein Profil sind dann weg${acc()?.user() ? ', auch in deinem Konto. Das Konto selbst bleibt' : ''}. Das lässt sich nicht rückgängig machen. Fotos sind nicht in der Sicherung.</p><div class="btns"><button class="b" data-a="wipe2">Endgültig löschen</button><button class="b l" data-a="export">Vorher sichern</button></div><button class="t" data-a="profile">Abbrechen</button></div>`; $('#wipe').scrollIntoView({ block: 'center' }); };
A.wipe2 = () => { if (D.main.active || FW) return toast('Beende zuerst dein laufendes Training.'); try { localStorage.removeItem('eisenzeit:entwurf'); if (!acc()?.user()) localStorage.removeItem('tonnova:gast'); } catch {} S.guest = false; S.redo = false; WZ = null; ready = null; S.tab = 'heute'; WY = { train: 'auto', essen: 'auto', ziel: 'auto' }; Pics.clear().catch(() => {}); let n = 0; for (const k of ['workouts', 'days', 'foods', 'recipes', 'main']) for (const id of Object.keys(D[k])) Store.put(k, id, null, 50 * n++); closeSheet(); render(); scrollTo(0, 0); toast('Alles ist zurückgesetzt'); };
A.demoon = () => { Store.demo(true); closeSheet(); S.tab = 'heute'; render(); };
A.demooff = () => { Store.demo(false); closeSheet(); closeOver(); S.tab = 'heute'; boot('bereit'); };
