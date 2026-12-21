// Der abgestimmte Tag: Tagesziele nach Belastung, Training umbauen, Kühlschrank, zwei Teller. Ohne Oberfläche (in Node testbar)
const Tag = (() => {
  const DEF = { 1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
  const week = n => DEF[Math.max(1, Math.min(7, n || 3))];
  const load = d => !d ? 0 : d.ld ? d.ld : d.kind === 'mob' ? .2 : d.kind === 'cardio' ? .8 : /bein|unterk|ganzk/i.test(d.name) ? 1.4 : 1;
  // Kohlenhydrate wandern von Ruhetagen zu Trainingstagen, der Wochenschnitt bleibt gleich
  function targets(t, l, avg) { const lim = Math.max(-t.kcal * .1, Math.min(t.kcal * .1, t.kcal * .07 * (l - avg))), c = Math.max(50, Math.round((t.c + lim / 4) / 5) * 5), k = Math.max(t.bmr || 0, t.kcal + (c - t.c) * 4); return { ...t, c: Math.round(t.c + (k - t.kcal) / 4), kcal: Math.round(k), dc: Math.round((k - t.kcal) / 4) }; }
  const EQS = { voll: ['kh', 'ka', 'kg'], kh: ['kh', 'kg'], kg: ['kg'] }, BAR = new Set(['pullup', 'chinup', 'invrow', 'dips']);
  const HARDX = new Set('pullup decpush deadlift boxjump broadjump jumpsquat skater burpee burpeebj mclimber nordic copenhagen onelegstand archer archerpull negpull muscleup hswall hspu pistol pistolbox lsit frog tuckfl sledpush sledpull skierg rowerg wallball sandbaglunge farmer slam'.split(' '));
  const secs = ex => ex.reduce((a, e) => a + e.sets * (40 + e.rest), 0);
  // o: min, eq ('' | voll | kh | kg), sore[], light. base: Ausstattung aus dem Profil
  function adapt(d, o, list, base = 'gym') {
    if (d.kind) return { ...d, ...(o.min ? { min: Math.min(d.min || 30, o.min) } : {}) };
    const allow = (a => a && base !== 'gym' ? a.filter(x => EQS[base].includes(x)) : a)(EQS[o.eq] || (base === 'gym' ? null : EQS[base])), sore = new Set(o.sore || []), by = id => list.find(e => e.id === id), fits = e => (!allow || allow.includes(e.eq)) && !(o.eq === 'kg' && BAR.has(e.id)), ex = [], used = new Set(d.ex.filter(e => by(e.id) && fits(by(e.id)) && !sore.has(by(e.id).m)).map(e => e.id)), swaps = [];
    const make = (e, x) => ({ ...e, id: x.id, ...(x.eq === 'kg' && !x.inc ? (([lo, hi]) => ({ lo, hi }))(Train.BW[x.id] || [8, 15]) : e.lo > 15 ? { lo: 10, hi: 15 } : {}) });
    for (const e of d.ex) {
      const x = by(e.id); if (!x || sore.has(x.m)) continue; let n = { ...e };
      if (!fits(x)) { const c = list.filter(y => y.m === x.m && !y.own && fits(y) && !used.has(y.id) && !HARDX.has(y.id)).sort((a, b) => Math.abs((a.sec?.length || 0) - (x.sec?.length || 0)) - Math.abs((b.sec?.length || 0) - (x.sec?.length || 0)))[0]; if (!c) continue; n = make(e, c); used.add(c.id); swaps.push([x.id, c.id]); }
      if (x.sec?.some(m => sore.has(m)) || o.light) n.sets = Math.max(1, n.sets - 1); ex.push(n);
    }
    for (const m of ['quad', 'brust', 'ruecken', 'hams', 'schulter', 'glutes', 'bauch']) { if (ex.length >= 3) break; if (sore.has(m) || ex.some(e => by(e.id).m === m)) continue; const c = list.find(y => y.m === m && !y.own && fits(y) && !used.has(y.id) && !HARDX.has(y.id)); if (c) { used.add(c.id); ex.push(make({ sets: 3, lo: 8, hi: 12, rest: 90 }, c)); } }
    let warm = d.warm || 0;
    if (o.min) { if (o.min <= 30) warm = 0; const b = (o.min - warm) * 60, cap = o.min <= 20 ? 45 : o.min <= 30 ? 60 : 90; for (const e of ex) e.rest = Math.min(e.rest, cap); while (secs(ex) > b && ex.some(e => e.sets > 2)) ex.reduce((a, c) => c.sets >= a.sets ? c : a).sets--; while (secs(ex) > b && ex.length > 2) ex.pop(); }
    const out = { ...d, ex, swaps }; warm ? out.warm = warm : delete out.warm; return out;
  }
  // Muskeln, die gestern viel gearbeitet haben und heute wieder die Hauptarbeit machen würden
  function tired(d, sets, by) { if (!d || d.kind) return []; const n = {}; for (const e of d.ex) { const m = by(e.id)?.m; if (m) n[m] = (n[m] || 0) + e.sets; } return Object.keys(n).filter(m => n[m] >= 3 && (sets[m] || 0) >= 6); }

  // Echter Verbrauch aus gegessenen Kalorien und Gewichtstrend (rund 7.700 kcal je Kilogramm)
  function need(days, now, t, trend, addDays, sum) {
    const from = addDays(now, -28), ks = Object.keys(days).filter(k => k >= from && k < now).sort(), eat = ks.map(k => sum(days[k].food || []).k).filter(k => k > t.bmr * .6), w = ks.filter(k => days[k].kg).map(k => ({ date: k, kg: days[k].kg })), span = w.length > 1 ? Math.round((Date.parse(w.at(-1).date) - Date.parse(w[0].date)) / 864e5) : 0, miss = { food: Math.max(0, 14 - eat.length), kg: Math.max(0, 6 - w.length), span: Math.max(0, 14 - span) };
    if (miss.food || miss.kg || miss.span) return { miss }; const tr = trend(w); if (tr == null) return { miss }; const raw = eat.reduce((a, b) => a + b) / eat.length - tr * 1100, form = t.form || t.tdee, trust = Math.min(.9, .5 + (eat.length - 14) * .03), v = Math.round(Math.max(form * .75, Math.min(form * 1.3, form + (raw - form) * trust)) / 10) * 10; return { v, eat: Math.round(eat.reduce((a, b) => a + b) / eat.length), tr, n: eat.length };
  }
  // Uhrzeiten für Mahlzeiten rund ums Training. at und dur in Minuten, snack: gibt es einen
  function timing(at, dur, snack = true) {
    const base = [480, 750, 1140, 960]; if (at == null) return { t: base, around: [] }; const end = at + dur, t = [...base];
    if (at < 600) { t[0] = end + 30; if (snack) { t[1] = Math.max(750, t[0] + 180); t[3] = 960; } return { t: [t[0], Math.max(750, t[0] + 180), 1140, 960], around: [0, 1], post: 0 }; }
    if (at < 870) { t[0] = Math.min(480, at - 150); t[1] = Math.max(750, end + 30); t[3] = Math.max(960, t[1] + 150); t[2] = Math.max(1140, t[3] + 150); return { t, around: [0, 1], pre: 0, post: 1 }; }
    const late = end + 30 > 1290; if (late) { t[2] = at - 150; t[3] = end + 20; t[1] = Math.min(750, t[2] - 240); return { t, around: [2, 3], pre: 2, post: 3 }; }
    t[1] = Math.min(750, at - 180); t[3] = snack ? Math.max(t[1] + 90, at - 60) : 960; t[2] = Math.max(1110, end + 30); return { t, around: snack ? [2, 3] : [1, 2], pre: snack ? 3 : 1, post: 2 };
  }
  // Aufbauwochen und danach eine leichte Woche. n: abgeschlossene Trainingswochen mit diesem Plan
  const phase = (n, lvl) => { const len = lvl === 1 ? 8 : 4, i = n % len; return { i: i + 1, len, light: i === len - 1 }; };

  // Wochenrückblick: höchstens drei gute Punkte und genau eine Änderung
  function review(x) {
    const g = [], de = (n, d = 0) => Number(n).toLocaleString('de-DE', { maximumFractionDigits: d }), h = m => `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')}`; if (x.n >= x.goal) g.push(`Trainingsziel erreicht: ${x.n} von ${x.goal} Einheiten.`); if (x.pr.length) g.push(x.pr.length === 1 ? 'Ein neuer Bestwert.' : `${x.pr.length} neue Bestwerte.`); if (x.pvol && x.vol > x.pvol * 1.03) g.push(`${de((x.vol / x.pvol - 1) * 100)} % mehr Gewicht bewegt als in der Woche davor.`); if (!x.quiet && x.eat >= 3 && x.p >= x.t.p * .92) g.push(`Im Schnitt ${de(x.p)} g Eiweiß am Tag, dein Ziel passt.`); if (x.sleep && x.sleep >= x.sgoal - 20) g.push(`Gut geschlafen, im Schnitt ${h(x.sleep)}.`); if (x.steps && x.steps >= x.stgoal) g.push(`Schrittziel im Schnitt erreicht: ${de(x.steps)}.`); if (!g.length) g.push(x.n ? `Du hast ${x.n === 1 ? 'einmal' : `${x.n}-mal`} trainiert. Das zählt.` : 'Du schaust hin. Damit fängt jede gute Woche an.');
    const next = x.n < x.goal && (x.full || x.goal - x.n > 7 - x.days) ? (x.n < x.goal / 2 ? { id: 'kurz', t: 'Zwei kurze Einheiten fest eintragen', b: `Es waren ${x.n} von ${x.goal}. Nimm dir zwei Termine mit je 30 Minuten vor, mehr ist ein Bonus.` } : { id: 'eine', t: 'Eine Einheit mehr', b: `Es waren ${x.n} von ${x.goal}. Leg den schwierigsten Tag auf einen Morgen oder verkürze ihn.` }) : x.sleep && x.sleep < x.sgoal - 45 ? { id: 'schlaf', t: '30 Minuten früher ins Bett', b: `Im Schnitt waren es ${h(x.sleep)}. Schlaf bringt dir gerade mehr als eine weitere Einheit.` } : !x.quiet && x.eat >= 3 && x.p < x.t.p * .85 ? { id: 'eiweiss', t: 'Eiweiß zum Frühstück', b: `Im Schnitt waren es ${de(x.p)} von ${x.t.p} g. Skyr, Quark, Eier oder Tofu am Morgen schließen den größten Teil der Lücke.` } : x.steps && x.steps < x.stgoal * .8 ? { id: 'schritte', t: 'Täglich 15 Minuten gehen', b: `Im Schnitt waren es ${de(x.steps)} Schritte. Ein kurzer Weg nach dem Essen reicht.` } : !x.quiet && x.eat < 3 ? { id: 'essen', t: 'An drei Tagen das Essen eintragen', b: 'Dann kann Tonnova dir sagen, ob es zu deinem Ziel passt.' } : { id: 'weiter', t: 'Genau so weitermachen', b: 'Es gibt nichts zu reparieren. Steiger bei einer Übung Gewicht oder Wiederholungen.' }; return { good: g.slice(0, 3), next };
  }
  // Zyklus planen: Wochenliste aus Aufbau (up), Diät (cut), Halten (hold), Diätpause (brk). rate liefert kg pro Woche
  function cycle(o) {
    const { T, kg, z, rate } = o, U = w => ({ t: 'up', w, pace: o.up }), C = w => ({ t: 'cut', w, pace: o.cut }), H = w => ({ t: 'hold', w }), run = (t, n, k) => { for (let i = 0; i < n; i++) k += rate(t, k, t === 'up' ? o.up : o.cut); return k; };
    // Diät bis zum Zielgewicht. Nach zwölf Wochen vier Wochen Halten, dazwischen auf Wunsch kurze Pausen
    const diet = (k, to, max = 200) => { const l = []; let n = 0, all = 0, st = 0; while (k > to + .05 && all < max) { if (st === 12) { if (all + 4 >= max) break; l.push(H(4)); all += 4; st = 0; } else if (o.brk && st === 6 && l.at(-1)?.t === 'cut' && all + 2 < max && k - to > 1.2) { l.push({ t: 'brk', w: 1 }); all++; if (all >= max) break; } const d = rate('cut', k, o.cut); if (!(d < -.02)) return null; k += d; const p = l.at(-1); p?.t === 'cut' ? p.w++ : l.push(C(1)); n++; st++; all++; } return { l, n, all, k }; };
    const join = l => l.filter(x => x.w > 0).reduce((a, x) => { const p = a.at(-1); p?.t === x.t ? p.w += x.w : a.push({ ...x }); return a; }, []);
    if (o.mode === 'halten') return { list: [H(T)] };
    if (o.mode === 'aufbau') { const l = []; let r = T; while (r > 0) { const u = r <= 28 ? r : 24; l.push(U(u)); r -= u; if (r > 0) { const h = Math.min(4, r); l.push(H(h)); r -= h; } } return { list: join(l) }; }
    if (o.mode === 'jahr') { if (T < 14) return { e: 'Für Aufbau und Diät im Wechsel brauchst du mindestens 14 Wochen. Wähle einen späteren Termin oder ein anderes Vorgehen.' }; const n = Math.max(1, Math.round(T / 30)), l = []; let r = T; for (let i = 0; i < n; i++) { const L = Math.round(r / (n - i)), c = o.lean ? 0 : Math.max(4, Math.min(12, Math.round(L * .27))), h1 = c ? (L >= 20 ? 2 : 1) : 0, h2 = L >= 24 ? 4 : 2, b = o.brk && c > 7 ? 1 : 0; l.push(U(L - c - h1 - h2 - b), H(h1)); if (b) l.push(C(Math.ceil(c / 2)), { t: 'brk', w: 1 }, C(Math.floor(c / 2))); else if (c) l.push(C(c)); l.push(H(h2)); r -= L; } return { list: join(l) }; }
    const now = diet(kg, z); if (!now) return { e: 'Mit deinem Bedarf ist dieses Ziel nicht sinnvoll erreichbar. Wähle ein höheres Gewicht oder ein ruhigeres Vorgehen.' };
    if (now.all > T) { const m = diet(kg, z, T); return { list: join(m.all < T ? [...m.l, H(T - m.all)] : m.l), late: true, need: now.all }; }
    if (!o.lean || true) for (let u = Math.min(28, T - 6); u >= 8; u--) { const d = diet(run('up', u, kg), z); if (!d || d.n > 16 || u + 2 + d.all > T) continue; const rest = T - u - 2 - d.all, mid = Math.min(4, rest); return { list: join([H(rest - mid), U(u), H(2 + mid), ...d.l]) }; }
    return { list: join([H(T - now.all), ...now.l]) };
  }
  // Liste mit Daten und erwartetem Gewicht. end zieht die letzte Phase bis zum Termin
  function lay({ list, start, end, kg, rate, addDays }) { let d = start, k = kg; return list.map((x, i) => { const from = d, kg0 = Math.round(k * 10) / 10; for (let j = 0; j < x.w; j++) k += rate(x.t, k, x.pace); let to = addDays(from, x.w * 7 - 1); if (end && i === list.length - 1 && end > to) to = end; d = addDays(to, 1); return { t: x.t, w: x.w, pace: x.pace || 0, from, to, kg0, kg1: Math.round(k * 10) / 10 }; }); }
  // Passt der Plan noch? Liest nur, ändert nichts. Reihenfolge ist die Dringlichkeit
  function tune(x) {
    const { pl, ws, today, addDays } = x, out = [], mine = ws.filter(w => w.planId === pl.id && w.dayId), lift = mine.filter(w => w.ex && !w.mob && !w.cardio), ids = [...new Set(pl.days.flatMap(d => d.ex.map(e => e.id)))], from = pl.from || mine.at(-1)?.date || today;
    // Erschöpfung: mehrere Übungen gleichzeitig deutlich schwächer
    if (!x.race && !x.ease) { let dn = 0, all = 0; for (const id of ids) { const h = x.hist(id).slice(-3); if (h.length < 3 || h.at(-1).date < addDays(today, -7)) continue; all++; const v = i => h[i].e1 || h[i].reps; if (v(2) < Math.max(v(0), v(1)) * .94) dn++; } if (dn >= 3 && dn >= all * .5) out.push({ id: 'ease', k: 'ease', n: dn }); }
    // Ausgelassen: drei volle Wochen unter dem Soll
    const wk = x.weekStart(today), cnt = [1, 2, 3].map(i => { const a = addDays(wk, -7 * i), b = addDays(a, 6); return a < from ? null : mine.filter(w => w.date >= a && w.date <= b).length; });
    if (pl.auto && cnt.every(c => c != null && c > 0 && c < x.week)) { const avg = cnt.reduce((a, b) => a + b) / 3, to = Math.max(2, Math.round(avg)); if (to < x.week) out.push({ id: 'days', k: 'days', from: x.week, to, avg }); }
    // Andere Wochentage als geplant
    if (!pl.calAt || pl.calAt < addDays(today, -28)) { const a = addDays(wk, -28), n = Array(7).fill(0); if (a >= from) { for (const d of new Set(mine.filter(w => w.date >= a && w.date < wk).map(w => w.date))) n[(new Date(d + 'T12:00:00').getDay() + 6) % 7]++; const to = n.findIndex((c, i) => c >= 3 && !x.wd.includes(i)), fr = x.wd.find(i => n[i] <= 1); if (to >= 0 && fr != null && !out.length) out.push({ id: 'shift', k: 'shift', from: fr, to }); } }
    // Dauert länger als gedacht
    if (!pl.trim || pl.trim < addDays(today, -21)) { const l = lift.filter(w => w.date >= (pl.trim || from)).slice(0, 4).map(w => ({ r: (w.end - w.start) / 6e4, d: pl.days.find(d => d.id === w.dayId) })).filter(w => w.d && w.r > 10 && w.r < 180); if (l.length >= 3) { const real = l.reduce((a, w) => a + w.r, 0) / l.length, plan = l.reduce((a, w) => a + x.mins(w.d), 0) / l.length; if (real > plan * 1.25 && real > plan + 10 && pl.days.some(d => !d.kind && d.ex.slice(2).some(e => e.sets > 2))) out.push({ id: 'trim', k: 'trim', real: Math.round(real), plan: Math.round(plan) }); } }
    // Stillstand: erst andere Wiederholungen, beim zweiten Mal eine andere Übung
    if (!out.some(o => o.k === 'ease')) for (const id of ids) { const e = pl.days.flatMap(d => d.ex).find(y => y.id === id), h = x.hist(id).filter(y => !e.at || y.date >= e.at).slice(-6); if (h.length < 5 || x.diff(h[0].date, h.at(-1).date) < 14 || h.at(-1).date < addDays(today, -21)) continue; const v = y => y.e1 || y.reps, a = Math.max(...h.slice(0, 2).map(v)), b = Math.max(...h.slice(2).map(v)); if (b > a * 1.01) continue; const fixed = !h.some(y => y.e1), to = x.alt(id); if (!e.rg && !fixed) { const down = e.lo >= 8, lo = down ? e.lo - 2 : e.lo + 3, hi = down ? e.hi - 2 : e.hi + 4; out.push({ id: 'p-' + id, k: 'range', ex: id, n: h.length, lo, hi, lo0: e.lo, hi0: e.hi }); } else if (to) out.push({ id: 'p-' + id, k: 'swap', ex: id, to, n: h.length }); }
    if (pl.auto && x.lvl === 1 && lift.length >= 24) out.push({ id: 'level', k: 'level', n: lift.length }); return out;
  }
  // Kalenderdatei nach RFC 5545, Ortszeit, zwölf Wochen lang wöchentlich
  function ics(ev, now) { const p = n => String(n).padStart(2, '0'), day = d => d.replace(/-/g, ''), tm = m => `${p(Math.floor(m / 60) % 24)}${p(m % 60)}00`, st = `${now.getUTCFullYear()}${p(now.getUTCMonth() + 1)}${p(now.getUTCDate())}T${p(now.getUTCHours())}${p(now.getUTCMinutes())}00Z`, tx = s => s.replace(/([\\,;])/g, '\\$1'), nx = d => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10); }; return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tonnova//DE', 'CALSCALE:GREGORIAN', ...ev.flatMap(e => ['BEGIN:VEVENT', `UID:tonnova-${e.id}-${day(e.d)}@tonnova`, `DTSTAMP:${st}`, ...(e.day ? [`DTSTART;VALUE=DATE:${day(e.d)}`, `DTEND;VALUE=DATE:${day(nx(e.d))}`] : [`DTSTART:${day(e.d)}T${tm(e.at)}`, `DURATION:PT${e.dur}M`, 'RRULE:FREQ=WEEKLY;COUNT=12']), `SUMMARY:${tx(e.n)}`, ...(e.al ? ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${tx(e.n)}`, `TRIGGER:-PT${e.al}M`, 'END:VALARM'] : []), 'END:VEVENT']), 'END:VCALENDAR', ''].join('\r\n'); }

  const PANTRY = new Set(['olivenoel', 'rapsoel', 'leinoel', 'senf', 'sojasauce', 'tamari', 'honig', 'ahornsirup']);
  // Rezepte nach dem sortieren, was noch fehlt. Ein vorhandener Ersatz zählt als da.
  function fridge(recipes, have, swap) {
    return recipes.map(r => { const ids = r.ing.filter(i => Array.isArray(i) && !PANTRY.has(i[0])).map(i => i[0]), subs = [], miss = ids.filter(id => { if (have.has(id)) return false; const s = (swap[id] || '').split(' ').find(x => x && x !== '-' && (have.has(x) || PANTRY.has(x))); if (s) { subs.push([id, s]); return false; } return true; }); return { r, miss, subs, hit: ids.length - miss.length, n: ids.length }; })
      .filter(x => x.n && x.hit && x.miss.length <= 3 && x.hit / x.n >= .4).sort((a, b) => a.miss.length - b.miss.length || b.hit / b.n - a.hit / a.n || b.hit - a.hit);
  }
  const plates = (qa, qb, total) => { const a = Math.round(qa / (qa + qb) * 100); return { a, b: 100 - a, ga: Math.round(total * qa / (qa + qb) / 5) * 5, gb: Math.round(total * qb / (qa + qb) / 5) * 5 }; };
  // Prüfziffer von EAN-8, UPC-A und EAN-13
  const ean = s => { s = String(s).replace(/\D/g, ''); if (s.length === 12) s = '0' + s; if (![8, 13].includes(s.length)) return null; const c = [...s].reverse().reduce((a, x, i) => a + x * (i % 2 ? 3 : 1), 0); return c % 10 ? null : s; };
  return { week, load, targets, adapt, tired, need, timing, phase, review, tune, cycle, lay, ics, fridge, plates, ean, EQS };
})();
