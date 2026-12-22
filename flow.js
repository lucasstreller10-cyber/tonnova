// Geführte Einheit mit Timer und Ansage für Cardio, Mobility und Aufwärmen
let FW = null, fwTick = null;
const FKEY = 'tonnova:einheit', voiceOn = () => { try { return localStorage.getItem('tonnova:stimme') !== 'aus'; } catch { return true; } };
const keepFlow = () => { try { FW ? localStorage.setItem(FKEY, JSON.stringify(FW)) : localStorage.removeItem(FKEY); } catch {} };
function say(t) { if (!voiceOn()) return; try { const u = new SpeechSynthesisUtterance(t); u.lang = 'de-DE'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} }
function startFlow(d, then = null) {
  if (D.main.active) return A.resume(); closeSheet(); const now = Date.now();
  FW = { day: clone(d), then: then?.id || null, planId: d.id ? plan()?.id || null : null, blocks: Train.blocks(d, d.id ? doneOf(d) : 0), i: 0, start: now, end: 0, left: 0, lost: 0 };
  FW.end = now + FW.blocks[0].s * 1000; beep(0); announce(); keepFlow(); showFlow();
}
function resumeFlow() { let f = null; try { f = JSON.parse(localStorage.getItem(FKEY)); } catch {} if (!f?.blocks?.length || Date.now() - f.start > 6 * 36e5) return; FW = f; showFlow(); }
function showFlow() { $('#over').hidden = false; document.body.style.overflow = 'hidden'; drawFlow(); clearInterval(fwTick); fwTick = setInterval(tickFlow, 250); try { navigator.wakeLock?.request('screen').then(l => lock = l).catch(() => {}); } catch {} }
function hideFlow() { clearInterval(fwTick); FW = null; keepFlow(); try { speechSynthesis.cancel(); } catch {} try { lock?.release(); } catch {} lock = null; closeOver(); }
const announce = () => { const b = FW.blocks[FW.i]; say(b.lv ? (FW.day.kind === 'mob' ? 'Los' : `${b.n}. ${b.s >= 60 ? `${nf(b.s / 60, 1)} ${b.s === 60 ? 'Minute' : 'Minuten'}` : `${b.s} Sekunden`}`) : b.n); };
const flowLeft = () => FW.paused ? FW.left : FW.end - Date.now();
function drawFlow() {
  const b = FW.blocks[FW.i], nx = FW.blocks.slice(FW.i + 1).filter(x => x.lv)[b.lv ? 0 : 1], C = 2 * Math.PI * 130;
  $('#over').innerHTML = `<div class="obar"><div class="wrap"><button class="icb" data-a="fdrop" aria-label="Einheit abbrechen">${ic('x')}</button><div style="flex:1"><h2>${esc(FW.day.name)}</h2><p class="s n" id="ftot"></p></div><button class="icb" data-a="fvoice" aria-pressed="${voiceOn()}" aria-label="Ansage ${voiceOn() ? 'ausschalten' : 'einschalten'}">${ic(voiceOn() ? 'sound' : 'mute')}</button></div></div>
  <div class="wrap flow lv${b.lv}"><div class="fring">${FW.day.kind === 'mob' ? figure(b.n, 'infl') : ''}<svg class="rg" viewBox="0 0 280 280" aria-hidden="true"><circle cx="140" cy="140" r="130"/><circle class="p" id="fp" cx="140" cy="140" r="130" stroke-dasharray="${C}"/></svg><div><p class="s">${b.lv ? ['', 'Ruhig', 'Zügig', 'Hart'][FW.day.kind === 'mob' ? 0 : b.lv] : 'Gleich'}${b.lv && FW.day.kind !== 'mob' && b.s >= 60 ? `<br>Puls ${pulse(b.lv)}` : ''}</p><b class="n" id="ft" role="timer"></b></div></div>
  <div class="fnow" aria-live="polite"><h1>${esc(b.n)}</h1><p>${esc(b.cue || '')}</p></div><p class="s">${nx ? `Danach: ${esc(nx.n)}` : 'Letzter Abschnitt'}</p>
  <div class="fbtn"><button class="rnd" data-a="fstep" data-n="-1" aria-label="Zurück">${ic('left')}</button><button class="fplay" data-a="fpause" aria-label="${FW.paused ? 'Weiter' : 'Pause'}">${ic(FW.paused ? 'play' : 'pause')}</button><button class="rnd" data-a="fstep" data-n="1" aria-label="Nächster Abschnitt">${ic('right')}</button></div>
  <button class="b l" data-a="${FW.then ? 'fdone' : 'fstop'}">${FW.then ? 'Direkt zum Training' : 'Beenden und speichern'}</button></div>`; paintFlow();
}
function paintFlow() {
  const b = FW.blocks[FW.i], l = Math.max(0, flowLeft()), C = 2 * Math.PI * 130, rest = l / 1000 + FW.blocks.slice(FW.i + 1).reduce((a, x) => a + x.s, 0);
  $('#ft').textContent = clock(l + 999); $('#fp').style.strokeDashoffset = C * (1 - l / (b.s * 1000)); $('#ftot').textContent = `Noch ${clock(rest * 1000)}`;
}
function tickFlow() {
  if (!FW || FW.paused || !$('#ft')) return; let moved = false;
  // War das Handy gesperrt, holt die Einheit die verstrichenen Abschnitte nach
  while (Date.now() >= FW.end) { if (FW.i >= FW.blocks.length - 1) return finishFlow(); FW.i++; FW.end += FW.blocks[FW.i].s * 1000; moved = true; }
  if (moved) { beep(1); try { navigator.vibrate?.(200); } catch {} announce(); keepFlow(); return drawFlow(); }
  paintFlow();
}
A.fpause = () => { if (FW.paused) { FW.lost += Date.now() - FW.paused; FW.end = Date.now() + FW.left; FW.paused = 0; } else { FW.left = Math.max(0, FW.end - Date.now()); FW.paused = Date.now(); try { speechSynthesis.cancel(); } catch {} } keepFlow(); drawFlow(); };
A.fstep = d => { let i = FW.i + +d.n; while (FW.blocks[i] && !FW.blocks[i].lv && +d.n < 0) i--; if (i >= FW.blocks.length) return finishFlow(); FW.i = Math.max(0, i); FW.left = FW.blocks[FW.i].s * 1000; FW.end = Date.now() + FW.left; if (!FW.paused) announce(); keepFlow(); drawFlow(); };
A.fvoice = () => { try { localStorage.setItem('tonnova:stimme', voiceOn() ? 'aus' : 'an'); if (!voiceOn()) speechSynthesis.cancel(); } catch {} drawFlow(); };
A.fdrop = () => { const old = clone(FW); if (!old.paused) { old.left = Math.max(0, old.end - Date.now()); old.paused = Date.now(); } hideFlow(); render(1); toast('Einheit abgebrochen', () => { FW = old; keepFlow(); showFlow(); }, 'Fortsetzen'); };
A.fstop = () => { const s = (Date.now() - FW.start - FW.lost - (FW.paused ? Date.now() - FW.paused : 0)) / 1000; if (s < 60) return toast('Unter einer Minute wird nichts gespeichert.'); finishFlow(); };
A.fdone = () => finishFlow();
function finishFlow() {
  const f = FW, now = Date.now(), lost = f.lost + (f.paused ? now - f.paused : 0); hideFlow();
  if (f.then) { const d = plan()?.days.find(x => x.id === f.then); return d ? startWorkout(todayVer(d)) : render(1); }
  const planned = Train.length(f.blocks) * 1000, end = Math.min(now, f.start + lost + planned + 6e4), id = 'w' + f.start, w = { id, date: Core.iso(new Date(f.start)), start: f.start, end: Math.max(f.start + 6e4, end - lost), name: f.day.name, ...(f.day.kind === 'mob' ? { mob: true } : { cardio: true }), ...(f.day.id && { planId: f.planId, dayId: f.day.id }) };
  if (w.cardio) { let t = (w.end - w.start) / 1000, h = 0; for (const x of f.blocks) { const u = Math.min(x.s, t); if (x.lv > 1) h += u; t -= u; if (t <= 0) break; } if (h >= 30) w.hard = Math.round(h / 60 * 10) / 10; if (f.day.mode === 'test' && f.i > 0) w.test = 1; }
  // Wochenprogramm: ab etwa zwei Dritteln der Zeit zählt die Einheit
  const cp = f.day.prog && cprog(); if (cp && cp.id === f.day.prog.id && cp.k === f.day.prog.k && w.end - w.start >= planned * .66) Store.put('main', 'cprog', { ...clone(cp), k: cp.k + 1, last: today() });
  Store.put('workouts', id, w, 0); mCheck(); beep(1); say('Geschafft'); render();
  openSheet('Geschafft!', `<div style="display:flex;align-items:center;gap:18px"><img class="fi" src="img/konfetti.webp" width="84" height="84" alt=""><p>${esc(w.name)}, ${Math.max(1, Math.round((w.end - w.start) / 6e4))} Minuten.</p></div>${w.test ? '<p id="vo2">Trag die Strecke deiner zwölf Minuten ein, ohne Aufwärmen und Ausklingen.</p>' : ''}${w.cardio ? `<label>Strecke in km<input data-i="fkm" data-id="${id}" inputmode="decimal" placeholder="optional"></label>` : ''}<label>Notiz<textarea data-i="wnote" data-id="${id}" placeholder="Wie lief es?" style="min-height:80px"></textarea></label><button class="b w" data-a="sheetclose">Fertig</button>`);
}
I.fkm = (d, el) => { const w = D.workouts[d.id], km = Core.num(el.value); if (w) { const n = clone(w); if (n.test) { const v = Train.vo2(km); km >= 1 && km < 5 ? n.vo2 = v : delete n.vo2; const o = $('#vo2'); if (o && n.vo2) o.innerHTML = `Geschätzte maximale Sauerstoffaufnahme: <b>${v} ml/min/kg</b>. Wiederhol den Test in sechs bis acht Wochen und vergleich dich mit dir selbst.`; } else km > 0 && km < 500 ? n.km = km : delete n.km; Store.put('workouts', d.id, n, 700); clearTimeout(I.fkm.t); I.fkm.t = setTimeout(() => { const m = mCheck(); if (m.length) toast(`Meilenstein geschafft: ${mName(m[0])}`); }, 1500); } };
