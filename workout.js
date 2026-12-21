// Laufendes Training: Sätze abhaken, Pause, Scheiben, Bestwerte
let W = null, open = 0, tick = null, audio = null, lock = null;
const isBW = x => x?.eq === 'kg';

function makeEx(e) {
  const x = exBy(e.id), last = Core.lastSets(strength(), e.id, W?.id), sg = x && Core.suggest(x, e, last);
  return { id: e.id, lo: e.lo, hi: e.hi, rest: e.rest, why: sg?.why || '', sets: Array.from({ length: e.sets }, (_, i) => ({ w: sg ? sg.w : null, r: sg ? sg.r : null, done: false })) };
}
function startWorkout(d) {
  if (D.main.active) return A.resume();
  const now = Date.now(); W = null;
  W = { id: 'w' + now, start: now, date: today(), name: d.name, planId: d.id ? plan()?.id : null, dayId: d.id || null, ex: [] };
  W.ex = d.ex.map(makeEx); open = 0; saveW(); closeSheet(); showW(); if (!W.ex.length) A.wadd();
}
A.startday = d => { const x = todayVer(plan().days.find(x => x.id === d.d)); if (D.main.active) return A.resume(); x.kind ? startFlow(x) : x.warm ? startFlow({ kind: 'mob', name: 'Aufwärmen', routine: Train.warmFor(x), min: x.warm }, x) : startWorkout(x); };
A.startfree = () => startWorkout({ name: 'Freies Training', ex: [] });
A.againw = d => { const w = D.workouts[d.id]; startWorkout({ name: w.name, ex: w.ex.map(e => ({ id: e.id, sets: e.sets.filter(Core.isWork).length || 3, lo: e.lo || 8, hi: e.hi || 12, rest: e.rest || 90 })) }); };
A.editw = d => { if (D.main.active) return toast('Beende zuerst das laufende Training.'); W = clone(D.workouts[d.id]); W.edit = true; W.ex.forEach(e => { e.lo ||= 8; e.hi ||= 12; e.rest ||= 90; }); open = 0; closeSheet(); showW(); };
A.resume = () => { W = clone(D.main.active); open = Math.max(0, W.ex.findIndex(e => e.sets.some(s => !s.done))); closeSheet(); showW(); };
const saveW = () => { if (!W.edit) Store.put('main', 'active', clone(W), 500); };

function showW() {
  $('#over').hidden = false; document.body.style.overflow = 'hidden'; drawW(); clearInterval(tick); tick = setInterval(tickW, 250);
  try { navigator.wakeLock?.request('screen').then(l => lock = l).catch(() => {}); } catch {}
}
function hideW() { clearInterval(tick); if (W && !W.keep) window.TonnovaNative?.rest(0); try { lock?.release(); } catch {} lock = null; W = null; closeOver(); }
const clock = ms => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600); return `${h ? h + ':' : ''}${Core.pad(Math.floor(s / 60) % 60)}:${Core.pad(s % 60)}`; };

function drawW(keep) {
  const o = $('#over'), y = o.scrollTop, total = W.ex.reduce((a, e) => a + e.sets.length, 0), done = W.ex.reduce((a, e) => a + e.sets.filter(s => s.done).length, 0);
  o.innerHTML = `<div class="obar"><div class="wrap"><button class="icb" data-a="wmin" aria-label="${W.edit ? 'Abbrechen' : 'Minimieren, Training läuft weiter'}">${ic(W.edit ? 'x' : 'down')}</button><div style="flex:1"><h2>${esc(W.name)}</h2><p class="s n" id="wclock">${W.edit ? dRel(W.date) : clock(Date.now() - W.start)}</p></div><button class="b" data-a="wend">${W.edit ? 'Speichern' : 'Beenden'}</button></div></div>
  <div class="wrap obody">${total ? `<p class="s" id="wprog">${done} von ${total} Sätzen</p><div class="oprog"><i style="width:${pct(done, total)}%"></i></div>` : ''}${W.ex.map(cardW).join('')}<div class="btns"><button class="b l" data-a="wadd">${ic('plus')}Übung hinzufügen</button></div>
  ${W.edit ? '' : `<button class="t" data-a="wdrop" style="justify-self:start">${ic('trash')}Training verwerfen</button>`}</div>${curSet() ? `<div class="wbar" id="wbar">${wBar()}</div>` : ''}<div class="rest ${curSet() ? 'up' : ''}" id="rest" hidden></div>`;
  o.scrollTop = keep ? y : 0; tickW();
}
function cardW(e, i) {
  const x = exBy(e.id) || { name: 'Gelöschte Übung', eq: 'ma' }, n = e.sets.filter(s => s.done).length, all = n === e.sets.length && n > 0;
  const headline = `<button data-a="wopen" data-n="${i}" aria-expanded="${open === i}"><span class="g"><b>${esc(x.name)}</b><span class="s">${all ? 'Fertig: ' + e.sets.map(s => `${s.w ? nf(s.w) + ' × ' : ''}${s.r}`).join(', ') : `${e.sets.length} × ${e.lo === e.hi ? e.lo : `${e.lo} bis ${e.hi}`}${n ? `, ${n} erledigt` : ''}`}</span></span>${all ? `<span style="color:var(--fat)">${ic('check')}</span>` : ic(open === i ? 'up' : 'down')}</button>`;
  if (open !== i) return `<div class="xc">${headline}</div>`;
  const last = Core.lastSets(strength(), e.id, W.id), cur = e.sets.find(s => !s.done) || e.sets.at(-1); let k = 0;
  return `<div class="xc" id="xc">${headline}<div class="xb">${e.why && !W.edit ? `<p class="s">${esc(e.why)}</p>` : !last ? '<p class="s">Zum ersten Mal dabei. Wähle ein Gewicht, bei dem am Ende noch zwei Wiederholungen gehen würden.</p>' : ''}
  <div class="sets"><div class="set"><span class="h">Satz</span><span class="h">Zuletzt</span><span class="h">${isBW(x) ? 'Zusatz kg' : 'kg'}</span><span class="h">Wdh.</span><span class="h"></span></div>
  ${e.sets.map((s, j) => { const p = last?.sets[k], lab = s.warm ? 'A' : ++k; return `<div class="set ${s.done ? 'dn' : s === cur ? 'cu' : ''}"><button class="num ${s.warm ? 'wa' : ''}" data-a="wsopt" data-n="${i}" data-j="${j}" aria-label="Satz ${j + 1}${s.warm ? ', Aufwärmsatz' : ''}, Optionen">${lab}</button><span class="pv">${s.warm || !p ? '' : `${p.w ? nf(p.w) + ' × ' : ''}${p.r}`}</span>
    <input id="s${i}-${j}w" data-i="wv" data-n="${i}" data-j="${j}" data-k="w" inputmode="decimal" enterkeyhint="done" value="${s.w == null ? '' : nf(s.w, 2)}" placeholder="${isBW(x) ? '0' : ''}" aria-label="Gewicht Satz ${j + 1}"><input id="s${i}-${j}r" data-i="wv" data-n="${i}" data-j="${j}" data-k="r" inputmode="numeric" enterkeyhint="done" value="${s.r ?? ''}" aria-label="Wiederholungen Satz ${j + 1}"><button class="ck" data-a="wck" data-n="${i}" data-j="${j}" aria-pressed="${!!s.done}" aria-label="Satz ${j + 1} erledigt">${ic('check')}</button></div>`; }).join('')}</div>
  <div id="pv">${x.eq === 'lh' && cur?.w ? plateView(cur.w, prof().bar || 20) : ''}</div>
  <div class="chips"><button class="chip" data-a="wsadd" data-n="${i}">${ic('plus')}Satz</button><button class="chip" data-a="winfoex" data-id="${e.id}">${ic('info')}Ausführung</button>${W.edit ? '' : `<button class="chip" data-a="pain" data-n="${i}" data-x="${e.id}">Es zwickt</button>`}<button class="chip" data-a="wswap" data-n="${i}">${ic('swap')}Tauschen</button><button class="chip" data-a="wxdel" data-n="${i}">${ic('trash')}Entfernen</button></div></div></div>`;
}
A.wopen = d => { open = open === +d.n ? -1 : +d.n; drawW(1); };
I.wv = (d, el) => {
  const e = W.ex[d.n], s = e.sets[d.j], v = Core.num(el.value); if (v != null && (v < 0 || v > 999)) return; s[d.k] = d.k === 'r' && v != null ? Math.round(v) : v;
  // Offene Folgesätze übernehmen den neuen Wert, solange sie nicht selbst geändert wurden
  s[d.k + 'x'] = 1; if (d.k === 'w') e.sets.forEach((q, j) => { if (j > +d.j && !q.done && !q.wx && !q.warm && !s.warm) { q.w = v; const f = $(`#s${d.n}-${j}w`); if (f) f.value = v == null ? '' : nf(v, 2); } });
  if ($('#wbar')) $('#wbar').innerHTML = wBar(); if (exBy(e.id)?.eq === 'lh' && $('#pv')) $('#pv').innerHTML = s.w ? plateView(s.w, prof().bar || 20) : ''; saveW();
};
A.wck = d => {
  const e = W.ex[d.n], s = e.sets[d.j], x = exBy(e.id);
  if (s.done) { s.done = false; saveW(); return drawW(1); }
  if (!s.r) { $(`#s${d.n}-${d.j}r`).focus(); return toast('Trag die Wiederholungen ein.'); }
  if (s.w == null) { if (!isBW(x)) { $(`#s${d.n}-${d.j}w`).focus(); return toast('Trag das Gewicht ein.'); } s.w = 0; }
  s.done = true; window.TonnovaNative?.tap(); TOAST.replaceChildren(); beep(0); if (!W.edit) { W.restEnd = Date.now() + e.rest * 1000; W.restLen = e.rest; W.rung = false; restNote(); }
  e.sets.forEach(q => { if (!q.done && q.r == null && !q.warm) { q.r = s.r; if (q.w == null) q.w = s.w; } });
  if (e.sets.every(q => q.done)) { const nx = W.ex.findIndex(q => q.sets.some(z => !z.done)); if (nx >= 0) { open = nx; saveW(); drawW(1); return $('#xc')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); } W.restEnd = 0; restNote(); saveW(); drawW(1); return toast('Alle Sätze geschafft', () => A.wend(), 'Beenden'); }
  saveW(); drawW(1);
};
A.wsadd = d => { const e = W.ex[d.n], l = e.sets.at(-1); e.sets.push({ w: l?.w ?? null, r: l?.r ?? null, done: false }); saveW(); drawW(1); };
A.wsopt = d => { const s = W.ex[d.n].sets[d.j]; openSheet(`Satz ${+d.j + 1}`, `<div class="pick"><button data-a="wwarm" data-n="${d.n}" data-j="${d.j}">${s.warm ? 'Als Arbeitssatz zählen' : 'Als Aufwärmsatz markieren'}<small>${s.warm ? '' : 'zählt nicht zur Statistik'}</small></button><button data-a="wsdel" data-n="${d.n}" data-j="${d.j}">Satz entfernen${ic('trash')}</button></div>`); };
A.wwarm = d => { const s = W.ex[d.n].sets[d.j]; s.warm = !s.warm; closeSheet(); saveW(); drawW(1); };
A.wsdel = d => { const e = W.ex[d.n], i = +d.n, [s] = e.sets.splice(d.j, 1); if (!e.sets.length) { W.ex.splice(i, 1); } closeSheet(); saveW(); drawW(1); toast('Satz entfernt', () => { if (!W.ex.includes(e)) W.ex.splice(i, 0, e); e.sets.splice(d.j, 0, s); saveW(); drawW(1); }); };
A.winfoex = d => A.exinfo(d);
A.wadd = () => pickExercise(e => { W.ex.push(makeEx({ id: e.id, sets: 3, lo: isBW(e) ? 8 : 8, hi: 12, rest: 90 })); open = W.ex.length - 1; closeSheet(); saveW(); drawW(1); $('#xc')?.scrollIntoView({ block: 'center' }); });
A.wswap = d => { const e = W.ex[d.n]; pickExercise(x => { W.ex[d.n] = makeEx({ id: x.id, sets: e.sets.length, lo: e.lo, hi: e.hi, rest: e.rest }); closeSheet(); saveW(); drawW(1); toast(`${x.name} eingesetzt`, () => { W.ex[d.n] = e; saveW(); drawW(1); }); }, exBy(e.id)?.m); };
A.wxdel = d => { const [e] = W.ex.splice(d.n, 1); saveW(); drawW(1); toast('Übung entfernt', () => { W.ex.splice(d.n, 0, e); saveW(); drawW(1); }); };
A.wmin = () => { const ed = W.edit; W.keep = !ed; hideW(); render(1); if (!ed) toast('Dein Training läuft weiter'); };
A.wdrop = () => { const old = clone(W); Store.put('main', 'active', null); hideW(); render(1); toast('Training verworfen', () => { Store.put('main', 'active', old); A.resume(); }); };

/* Pausentimer */
function tickW() {
  if (!W) return; const c = $('#wclock'); if (c && !W.edit) c.textContent = clock(Date.now() - W.start);
  const r = $('#rest'); if (!r) return; const left = (W.restEnd || 0) - Date.now();
  if (left <= -4000 || !W.restEnd) { if (W.restEnd && !W.rung) { W.rung = true; } r.hidden = true; return; }
  if (r.hidden || !r.firstChild) { r.hidden = false; r.innerHTML = `<div class="wrap"><span class="tr"><i></i></span><span class="big" id="rt"></span><button class="b" data-a="radd" data-n="-15" aria-label="15 Sekunden weniger">−15</button><button class="b" data-a="radd" data-n="15" aria-label="15 Sekunden mehr">+15</button><button class="b" data-a="rskip">Weiter</button></div>`; }
  $('#rt').textContent = left > 0 ? clock(left + 999) : 'Los geht’s'; $('.tr i', r).style.width = pct(left, W.restLen * 1000) + '%';
  if (left <= 0 && !W.rung) { W.rung = true; beep(1); try { navigator.vibrate?.([200, 100, 200]); } catch {} }
}
const restNote = () => { const e = W?.ex.find(e => e.sets.some(s => !s.done)); window.TonnovaNative?.rest(W?.restEnd || 0, e ? `Weiter mit ${exBy(e.id)?.name || 'dem nächsten Satz'}` : 'Weiter geht’s'); };
A.radd = d => { W.restEnd = Math.max(Date.now(), W.restEnd + d.n * 1000); W.restLen = Math.max(15, W.restLen + +d.n); if (W.restEnd > Date.now()) W.rung = false; restNote(); saveW(); tickW(); };
A.rskip = () => { W.restEnd = 0; restNote(); saveW(); tickW(); };
function beep(on) { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); if (!on) return; for (const [t, f] of [[0, 740], [.18, 740], [.36, 988]]) { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; o.connect(g).connect(audio.destination); g.gain.setValueAtTime(.18, audio.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + t + .15); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .16); } } catch {} }

A.wend = () => {
  const ex = W.ex.map(e => ({ id: e.id, lo: e.lo, hi: e.hi, rest: e.rest, sets: e.sets.filter(s => s.done).map(s => ({ w: s.w || 0, r: s.r, done: true, ...(s.warm && { warm: true }) })) })).filter(e => e.sets.length);
  if (!ex.length) return openSheet('Noch kein Satz abgehakt', `<p>Hake mindestens einen Satz ab, damit das Training gespeichert wird.</p><div class="btns"><button class="b" data-a="sheetclose">Weiter trainieren</button><button class="b l" data-a="wdrop2">Verwerfen</button></div>`);
  const left = W.ex.reduce((a, e) => a + e.sets.filter(s => !s.done).length, 0);
  if (left && !W.edit) return openSheet('Training beenden?', `<p>${left === 1 ? 'Ein Satz ist' : `${left} Sätze sind`} noch offen. Gespeichert werden nur abgehakte Sätze.</p><div class="btns"><button class="b" data-a="wsave">Beenden und speichern</button><button class="b l" data-a="sheetclose">Weiter trainieren</button></div>`);
  A.wsave();
};
A.wdrop2 = () => { closeSheet(); W.edit ? A.wmin() : A.wdrop(); };
A.wsave = () => {
  const ed = W.edit, ex = W.ex.map(e => ({ id: e.id, lo: e.lo, hi: e.hi, rest: e.rest, sets: e.sets.filter(s => s.done).map(s => ({ w: s.w || 0, r: s.r, done: true, ...(s.warm && { warm: true }) })) })).filter(e => e.sets.length);
  const w = { id: W.id, date: W.date, start: W.start, end: ed ? W.end : Date.now(), name: W.name, planId: W.planId || null, dayId: W.dayId || null, ex, ...(W.note && { note: W.note }) };
  Store.put('workouts', w.id, w, 0); if (!ed) Store.put('main', 'active', null, 0); hideW(); S.tab = ed ? 'training' : 'heute'; render();
  if (ed) { closeSheet(); return toast('Training aktualisiert'); }
  const mi = mCheck(), pr = Core.records(strength(), w); if (pr.length) window.TonnovaNative?.success(); const n = weekCount(), v = Core.volume(w);
  openSheet('Geschafft!', `<div style="display:flex;align-items:center;gap:18px"><img class="fi" src="img/${pr.length ? 'pokal' : 'konfetti'}.webp" width="84" height="84" alt=""><p>${n >= weekGoal() ? 'Wochenziel erreicht. Stark!' : `Noch ${weekGoal() - n} bis zu deinem Wochenziel.`}</p></div><div class="stats"><div><b>${Math.max(1, Math.round((w.end - w.start) / 6e4))}</b><small>Minuten</small></div><div><b>${Core.setCount(w)}</b><small>Sätze</small></div>${v ? `<div><b>${nf(v, 0)}</b><small>kg bewegt</small></div>` : ''}<div><b>${n}/${weekGoal()}</b><small>diese Woche</small></div></div>
  ${mi.length ? `<div class="panel"><h3>Meilenstein geschafft!</h3><p>${mi.map(m => esc(mName(m))).join(', ')}</p></div>` : ''}
  ${pr.length ? `<section><h2>${pr.length === 1 ? 'Ein neuer Bestwert' : `${pr.length} neue Bestwerte`}</h2><div class="list">${pr.map(r => `<div class="row"><div class="g"><b>${exLine(r)}</b><span class="s">${r.e1 ? `Geschätztes Maximum ${nf(r.e1)} kg, vorher ${nf(r.before)} kg` : `${r.reps} Wiederholungen, vorher ${r.before}`}</span></div><span class="r">${r.best.w ? `${nf(r.best.w)} × ` : ''}${r.best.r}</span></div>`).join('')}</div></section>` : ''}
  <label>Notiz<textarea id="wn" data-i="wnote" data-id="${w.id}" placeholder="Wie lief es?" style="min-height:80px"></textarea></label><button class="b w" data-a="sheetclose">Fertig</button>`);
};
I.wnote = (d, el) => { const w = D.workouts[d.id]; if (w) Store.put('workouts', d.id, { ...clone(w), note: el.value.slice(0, 1000) }, 700); };
