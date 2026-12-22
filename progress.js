// Fortschritt: Kraft, Körper, Statistik
V.fortschritt = () => head('Fortschritt', '', seg('prog', [['ziele', 'Ziele'], ['kraft', 'Kraft'], ...(prof().quiet ? [] : [['koerper', 'Körper']]), ...(simple() ? [] : [['statistik', 'Statistik']])])) + `<main class="wrap">${{ ziele: pZiele, kraft: pKraft, koerper: pBody, statistik: pStats }[prof().quiet && S.prog === 'koerper' ? 'kraft' : simple() && S.prog === 'statistik' ? 'ziele' : S.prog]()}${moreBtn()}</main>`;
const range = n => Array.from({ length: n }, (_, i) => Core.addDays(today(), i - n + 1));

function pKraft() {
  const w = strength(); if (!w.length) return `<div class="empty"><h2>Hier siehst du, wie du stärker wirst</h2><p>Nach zwei Trainings mit derselben Übung erscheint dein Verlauf.</p><button class="b" data-a="tab" data-v="heute">Zum Training</button></div>`;
  const c = {}; w.forEach(x => x.ex.forEach(e => c[e.id] = (c[e.id] || 0) + 1));
  const ids = Object.keys(c).filter(exBy).sort((a, b) => (exBy(b).eq === 'lh') - (exBy(a).eq === 'lh') || c[b] - c[a]), id = ids.includes(S.xsel) ? S.xsel : ids[0]; if (!id) return '';
  const h = Core.history(w, id), rep = !h.some(x => x.e1 > 0), y = x => rep ? x.reps : x.e1, first = h[0], best = h.reduce((a, b) => y(b) > y(a) ? b : a), ch = first && y(first) ? (y(best) / y(first) - 1) * 100 : 0;
  const recs = ids.map(i => { const q = Core.history(w, i), r = !q.some(x => x.e1 > 0); return { i, r, b: q.reduce((a, b) => (r ? b.reps > a.reps : b.e1 > a.e1) ? b : a, q[0]) }; }).filter(x => x.b).sort((a, b) => a.b.date < b.b.date ? 1 : -1);
  return `<section><select id="xsel" data-i="xsel" aria-label="Übung" style="font-weight:800;font-size:19px">${ids.map(i => `<option value="${i}" ${i === id ? 'selected' : ''}>${esc(exBy(i).name)}</option>`).join('')}</select>
  <div class="stats" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div><b>${nf(y(best))} ${rep ? 'Wdh.' : 'kg'}</b><small>${rep ? 'meiste Wiederholungen' : 'geschätztes Maximum'}</small></div><div><b>${h.length > 1 ? `${ch >= 0 ? '+' : '−'}${nf(Math.abs(ch), 0)} %` : 'Start'}</b><small>seit ${dShort(first.date)}</small></div></div>
  ${h.length > 1 ? chart('ck', lineChart(h.map(x => ({ date: x.date, y: y(x), t: rep ? '' : `${nf(x.best.w)} × ${x.best.r}` })), { unit: rep ? 'Wdh.' : 'kg' }), 220) + asTable(['Tag', 'Bester Satz', rep ? 'Wdh.' : 'Maximum'], [...h].reverse().map(x => [dShort(x.date), rep ? `${x.reps}` : `${nf(x.best.w)} × ${x.best.r}`, nf(y(x))])) : '<p class="s">Noch ein Training mit dieser Übung, dann erscheint die Kurve.</p>'}</section>
  <section><h2>Bestwerte</h2><div class="list">${recs.slice(0, 20).map(x => `<button class="row" data-a="exinfo" data-id="${x.i}"><span class="g"><b>${esc(exBy(x.i).name)}</b><span class="s">${dRel(x.b.date)}</span></span><span class="r n">${x.r ? `${x.b.reps} Wdh.` : `${nf(x.b.best.w)} × ${x.b.best.r}`}</span></button>`).join('')}</div></section>`;
}
I.xsel = (_, el) => { S.xsel = el.value; render(1); };

// Einzelne Messungen, jede lässt sich antippen oder löschen
const kgList = pts => { const l = [...pts].reverse(), sh = S.kgall ? l : l.slice(0, 5); return `<h3>Messungen</h3><div class="list">${sh.map(x => `<div class="row"><button class="g" data-a="kgedit" data-d="${x.date}" style="text-align:left"><b>${nf(x.y)} kg</b><span class="s">${dRel(x.date)}</span></button><button class="icb" data-a="kgdel" data-d="${x.date}" aria-label="${nf(x.y)} kg vom ${dShort(x.date)} löschen">${ic('trash')}</button></div>`).join('')}</div>${l.length > 5 && !S.kgall ? `<button class="b l" data-a="kgall">Alle ${l.length} anzeigen</button>` : ''}`; };
A.kgall = () => { S.kgall = true; render(1); };
A.kgedit = d => { A.weigh(); const v = day(d.d); $('#w-date').value = d.d; $('#w-kg').value = v.kg ? nf(v.kg) : ''; $('#w-waist').value = v.waist || ''; };
A.kgdel = d => {
  const old = clone(D.days[d.d]), was = prof().kg, v = clone(old), latest = !Object.keys(D.days).some(k => k > d.d && D.days[k].kg); delete v.kg; Store.put('days', d.d, Object.keys(v).length ? v : null);
  const k = Object.keys(D.days).filter(k => D.days[k].kg).sort().at(-1); if (latest && k) saveProfile({ kg: D.days[k].kg });
  render(1); toast('Messung gelöscht', () => { Store.put('days', d.d, old); if (prof().kg !== was) saveProfile({ kg: was }); render(1); });
};

function pBody() {
  const from = Core.addDays(today(), -89), pts = Object.keys(D.days).filter(k => D.days[k].kg && k >= from).sort().map(k => ({ date: k, y: D.days[k].kg })), wa = Object.keys(D.days).filter(k => D.days[k].waist && k >= from).sort().map(k => ({ date: k, y: D.days[k].waist }));
  const avg = pts.map((p, i) => { const l = pts.slice(0, i + 1).filter(q => Core.diffDays(q.date, p.date) < 7); return Core.r1(l.reduce((a, q) => a + q.y, 0) / l.length); });
  const tr = Core.weightTrend(pts.slice(-14).map(p => ({ date: p.date, kg: p.y }))), d14 = range(14), sl = d14.map(d => ({ l: String(+d.slice(8)), t: dShort(d), y: (day(d).sleep || 0) / 60 })), st = d14.map(d => ({ l: String(+d.slice(8)), t: dShort(d), y: day(d).steps || 0 }));
  const mean = (a, k) => { const v = a.filter(x => x.y > 0); return v.length ? v.reduce((s, x) => s + x.y, 0) / v.length : 0; }, p = prof();
  return `<div class="two"><section><div class="hd"><h2>Gewicht</h2><button class="t" data-a="weigh">Eintragen</button></div>
  ${pts.length ? `<div class="stats" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div><b>${nf(avg.at(-1))} kg</b><small>Schnitt der letzten 7 Tage</small></div><div><b>${tr == null ? 'Folgt' : `${tr >= 0 ? '+' : '−'}${nf(Math.abs(tr))} kg`}</b><small>Trend pro Woche</small></div></div>` : '<p class="s">Trag dein Gewicht ein paarmal pro Woche ein, dann siehst du den Trend ohne Tagesschwankungen.</p>'}
  ${pts.length > 1 ? chart('cw', lineChart(pts, { avg }), 210) + `<p class="s">Punkte sind einzelne Messungen, die Linie ist der 7-Tage-Schnitt.</p>` : ''}${pts.length ? kgList(pts) : ''}
  ${wa.length > 1 ? `<h3>Bauchumfang</h3>${chart('cwa', lineChart(wa, { unit: 'cm' }), 170)}` : ''}</section>
  <div style="display:grid;gap:30px"><section><div class="hd"><h2>Schlaf</h2><button class="t" data-a="health">Eintragen</button></div>${mean(sl) ? `<p>Im Schnitt <b>${Core.fmtMin(mean(sl) * 60)}</b>, Ziel ${Core.fmtMin(p.sleepGoal || 480)}</p>${chart('cs', barChart(sl, { unit: 'Stunden', d: 1, col: 'pro', target: (p.sleepGoal || 480) / 60 }), 170)}` : '<p class="s">Noch keine Schlafdaten. Tippe auf „Eintragen“ oder füge mehrere Tage aus deiner Uhr-App ein.</p>'}</section>
  <section><div class="hd"><h2>Schritte</h2><button class="t" data-a="health">Eintragen</button></div>${mean(st) ? `<p>Im Schnitt <b>${nf(mean(st), 0)}</b>, Ziel ${nf(p.stepGoal || 8000, 0)}</p>${chart('cst', barChart(st, { unit: 'Schritte', col: 'fat', target: p.stepGoal || 8000, fmt: v => nf(v, 0) }), 170)}` : '<p class="s">Noch keine Schritte eingetragen.</p>'}</section></div></div>`;
}

function pStats() {
  const all = workouts(), n = +S.span, from = Core.addDays(today(), 1 - n), w = all.filter(x => x.date >= from); if (!all.length && !Object.values(D.days).some(d => d.food?.length)) return `<div class="empty"><h2>Noch keine Zahlen</h2><p>Nach dem ersten Training siehst du hier Volumen, trainierte Muskeln und deine Regelmäßigkeit.</p><button class="b" data-a="tab" data-v="heute">Zum Training</button></div>`;
  const vol = w.reduce((a, x) => a + Core.volume(x), 0), min = w.reduce((a, x) => a + (x.end - x.start) / 6e4, 0), ms = Core.muscleSets(strength(), Core.addDays(today(), -6), today(), exBy), mk = Object.keys(MUSCLES).sort((a, b) => (ms[b] || 0) - (ms[a] || 0)), mx = Math.max(24, ...Object.values(ms));
  const wk = Core.weekStart(today()), wn = n <= 28 ? 8 : 12, weeks = Array.from({ length: wn }, (_, i) => Core.addDays(wk, (i - wn + 1) * 7)).map(k => ({ l: `${+k.slice(8)}.${+k.slice(5, 7)}.`, t: `Woche ab ${dShort(k)}`, y: all.filter(x => x.ex && Core.weekStart(x.date) === k).reduce((a, x) => a + Core.volume(x), 0) / 1000 }));
  const cal = Array.from({ length: 84 }, (_, i) => Core.addDays(wk, i - 77)), did = new Set(all.map(x => x.date)), fd = range(14), t = goalT(), fk = fd.map(d => ({ l: String(+d.slice(8)), t: dShort(d), y: Core.sum(day(d).food || []).k })), lg = fd.map(d => Core.sum(day(d).food || [])).filter(x => x.k > 500), av = k => lg.reduce((a, x) => a + x[k], 0) / lg.length;
  return `<div class="chips wrapc">${[[7, 'Woche'], [28, 'Monat'], [84, 'Quartal'], [365, 'Jahr']].map(([v, l]) => `<button class="chip" data-a="span" data-v="${v}" aria-pressed="${n === v}">${l}</button>`).join('')}</div>
  <div class="stats"><div><b>${w.length}</b><small>Trainings</small></div><div><b>${nf(vol / 1000)} t</b><small>bewegt</small></div><div><b>${nf(min / 60)} h</b><small>Trainingszeit</small></div><div><b>${Core.weekStreak(all.filter(x => !x.mob || x.dayId), weekGoal())}</b><small>Wochen in Folge am Ziel</small></div></div>
  ${sample ? `<div class="panel" id="wc"><div class="hd"><h3>Wochencheck mit Claude</h3><button class="b" style="padding:10px 16px" data-a="weekcheck">Auswerten</button></div><p class="s">Claude liest deine letzten zwei Wochen und nennt dir die nächsten Schritte.</p></div>` : ''}
  <div class="two"><section><h2>Trainierte Muskeln, letzte 7 Tage</h2>${bodyMap(ms)}</section>
  <section><h2>Sätze pro Muskel</h2><div class="hbs">${mk.map(m => `<div class="hb"><span>${MUSCLES[m]}</span><span class="tr"><span class="z" style="left:${10 / mx * 100}%;width:${10 / mx * 100}%"></span><i style="width:${(ms[m] || 0) / mx * 100}%;background:var(--m3)"></i></span><b class="n" style="text-align:right">${nf(ms[m] || 0)}</b></div>`).join('')}</div><p class="s">Der graue Bereich zeigt 10 bis 20 Sätze pro Woche, für die meisten ein guter Rahmen zum Muskelaufbau. Nebenmuskeln zählen halb.</p></section>
  <section><h2>Volumen pro Woche</h2>${chart('cv', barChart(weeks, { unit: 't', d: 1 }), 200)}${asTable(['Woche ab', 'Tonnen'], [...weeks].reverse().map(x => [x.l, nf(x.y)]))}</section>
  <section><h2>Trainingstage</h2><div class="calb"><div class="cal" role="img" aria-label="${cal.filter(d => did.has(d)).length} Trainingstage in den letzten zwölf Wochen">${cal.map(d => `<i class="${did.has(d) ? 'a' : ''} ${d > today() ? 'fu' : ''}" title="${dShort(d)}"></i>`).join('')}</div></div><p class="s">Zwölf Wochen, jede Spalte eine Woche von Montag bis Sonntag.</p></section>
  ${prof().quiet ? '<section hidden>' : '<section>'}<h2>Kalorien, letzte 14 Tage</h2>${lg.length ? `<p>Im Schnitt <b>${nf(av('k'), 0)} kcal</b> und <b>${nf(av('p'), 0)} g Eiweiß</b> an ${lg.length} Tagen mit Einträgen</p>${chart('cf', barChart(fk, { unit: 'kcal', col: 'car', target: t.kcal, fmt: v => nf(v, 0) }), 190)}<p class="s">Gestrichelt: dein Ziel von ${nf(t.kcal, 0)} kcal.</p>` : '<p class="s">Trag dein Essen ein, dann siehst du hier deinen Schnitt.</p>'}</section></div>`;
}
A.span = d => { S.span = +d.v; render(1); };
