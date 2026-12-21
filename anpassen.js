// Der Plan passt sich an: Vorschläge aus den letzten Trainings, auf Wunsch kleine Änderungen von allein
const adaptS = () => D.main.adapt || {}, avoidO = () => D.main.trainopt?.avoid || [];
const adaptLog = (t, x = {}) => { const a = clone(adaptS()); Store.put('main', 'adapt', { ...a, ...x, list: [{ d: today(), t }, ...(a.list || [])].slice(0, 20) }); };
function planCheck() {
  const pl = plan(), p = prof(); if (!pl || !p || D.main.active) return []; const no = adaptS().no || {};
  return Tag.tune({ pl, ws: workouts(), hist: id => Core.history(strength(), id), today: today(), addDays: Core.addDays, weekStart: Core.weekStart, diff: Core.diffDays, week: weekGoal(), wd: wdays(), lvl: pl.lvl || D.main.trainopt?.lvl || 2, mins: minutes, goal: p.goal, race: raceWeek() || deload(), ease: p.ease >= today(), alt: id => Train.alts(id, p.eq, pl.lvl || 2, avoidO(), new Set(pl.days.flatMap(d => d.ex.map(e => e.id)))) })
    .filter(x => !(no[x.id] >= today())).map(x => ({ ...x, ...tuneText(x) }));
}
function tuneText(x) {
  const n = id => exBy(id)?.name || 'Übung'; return {
    range: () => ({ t: `${n(x.ex)}: neuer Reiz`, b: `Seit ${x.n} Trainings geht es hier nicht voran. Andere Wiederholungen helfen oft: ${x.lo} bis ${x.hi} statt ${x.lo0} bis ${x.hi0}.`, l: 'Anpassen' }),
    swap: () => ({ t: `${n(x.ex)} austauschen`, b: `Trotz neuer Wiederholungen steht es still. ${n(x.to)} trifft dieselben Muskeln.`, l: 'Austauschen' }),
    trim: () => ({ t: 'Training auf deine Zeit kürzen', b: `Du brauchst im Schnitt ${x.real} statt ${x.plan} Minuten. Bei den kleinen Übungen fällt ein Satz weg, die wichtigen bleiben.`, l: 'Kürzen' }),
    days: () => ({ t: `Plan mit ${x.to} statt ${x.from} Einheiten?`, b: `In den letzten drei Wochen waren es im Schnitt ${nf(x.avg)}. Ein Plan, den du ganz schaffst, bringt mehr.`, l: 'Vorschlag ansehen' }),
    level: () => ({ t: 'Bereit für den nächsten Plan', b: `${x.n} Krafttrainings geschafft. Dein Plan kann jetzt mehr Umfang und neue Übungen vertragen.`, l: 'Vorschlag ansehen' }),
    ease: () => ({ t: 'Zeit für ein paar leichte Tage', b: `Bei ${x.n} Übungen ging zuletzt weniger als davor. Eine Woche mit weniger Sätzen, dann geht es erholt weiter.`, l: 'Sieben Tage leichter' }),
    shift: () => ({ t: `${WD[x.to]} statt ${WD[x.from]}?`, b: `Du trainierst meistens am ${WD[x.to]}, der ${WD[x.from]} fällt oft aus. Der Kalender kann sich danach richten.`, l: 'Kalender anpassen' })
  }[x.k]();
}
function applyTune(x) {
  const old = [clone(plans()), clone(prof()), clone(adaptS())], ps = clone(old[0]), pl = ps.list.find(p => p.id === plan().id), each = f => pl.days.forEach(d => d.ex.forEach((e, j) => f(e, d, j)));
  if (x.k === 'range') each(e => { if (e.id === x.ex) Object.assign(e, { lo: x.lo, hi: x.hi, at: today(), rg: 1 }); });
  if (x.k === 'swap') each((e, d) => { if (e.id === x.ex && !d.ex.some(y => y.id === x.to)) { const [lo, hi] = Train.BW[x.to] || [e.lo, e.hi]; Object.assign(e, { id: x.to, lo, hi, at: today(), rg: 0 }); } });
  if (x.k === 'trim') { for (const d of pl.days) if (!d.kind) d.ex.slice(2).forEach(e => { if (e.sets > 2) e.sets--; }); pl.trim = today(); }
  if (x.k === 'shift') { const a = wkOf(), c = WD.map((_, i) => baseId(Core.addDays(a, i))); c[x.to] = c[x.from]; c[x.from] = null; pl.cal = c; pl.calAt = today(); }
  if (x.k === 'ease') saveProfile({ ease: Core.addDays(today(), 6) }); else Store.put('main', 'plans', ps);
  if (x.k === 'shift') { const t = { ...(prof().times || {}) }; if (t[x.from]) t[x.to] = t[x.from]; delete t[x.from]; saveProfile({ wd: pl.cal.flatMap((y, i) => y ? [i] : []), times: t }); }
  adaptLog(x.t); return () => { Store.put('main', 'plans', old[0]); Store.put('main', 'profile', old[1]); Store.put('main', 'adapt', old[2]); render(1); };
}
A.tune = d => {
  const x = planCheck().find(y => y.id === d.id); if (!x) return render(1);
  if (x.k === 'days' || x.k === 'level') { closeSheet(); A.gen(); if (x.k === 'level') GO.lvl = 2; else { let cut = x.from - x.to; const c = Math.min(cut, GO.cardio); GO.cardio -= c; cut -= c; GO.days = Math.max(2, GO.days - cut); } return A.gmake(); }
  const un = applyTune(x); render(1); toast('Dein Plan ist angepasst', un);
};
A.tunex = d => { const old = clone(adaptS()); Store.put('main', 'adapt', { ...clone(old), no: { ...(old.no || {}), [d.id]: Core.addDays(today(), 14) } }); render(1); toast('Für zwei Wochen ausgeblendet', () => { Store.put('main', 'adapt', old); render(1); }); };
// Nur kleine Änderungen laufen von allein. Tage, Umfang und leichte Wochen entscheidet immer der Mensch
const autoTune = () => { if (!adaptS().auto || !prof() || locked() || Store.mode === 'demo') return null; const x = planCheck().find(y => ['range', 'swap', 'trim'].includes(y.k)); return x ? { x, un: applyTune(x) } : null; };
const tuneBox = x => `<div class="panel tb"><div class="hd"><h3>${esc(x.t)}</h3><button class="icb" style="margin:-10px" data-a="tunex" data-id="${x.id}" aria-label="Ausblenden">${ic('x')}</button></div><p class="s">${esc(x.b)}</p><button class="b l" data-a="tune" data-id="${x.id}">${x.l}</button></div>`;
const tuneCard = () => { const l = planCheck(); return l.length ? `<section><h2>Dein Plan passt sich an</h2>${tuneBox(l[0])}</section>` : ''; };
function vTune() { const l = planCheck(), a = adaptS(), h = (a.list || []).slice(0, 4); return `<section><h2>Plan-Check</h2>${l.map(tuneBox).join('') || '<p class="s">Alles passt. Tonnova prüft nach jedem Training Fortschritt, Dauer, Erholung und ausgelassene Tage.</p>'}<label class="sw">Kleine Änderungen von allein übernehmen<input type="checkbox" data-i="autotune" ${a.auto ? 'checked' : ''}></label><p class="s">Andere Wiederholungen, Übungstausch und kürzere Einheiten. Alles Größere fragt Tonnova immer.</p>${h.length ? `<details><summary>Zuletzt angepasst</summary><ul class="gl">${h.map(x => `<li><span>${esc(x.t)}</span><span class="s">${dShort(x.d)}</span></li>`).join('')}</ul></details>` : ''}</section>`; }
I.autotune = (_, el) => { Store.put('main', 'adapt', { ...clone(adaptS()), auto: el.checked }); };
