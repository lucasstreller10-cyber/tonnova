// Rechenkern: keine Oberfläche, nur Funktionen (in Node testbar)
const Core = (() => {
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const today = () => iso(new Date());
  const weekStart = s => { const d = parse(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return iso(d); };
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const num = v => { const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
  const r1 = n => Math.round(n * 10) / 10;

  // Geschätztes Maximum nach Epley, ab 12 Wiederholungen gedeckelt
  const e1rm = (w, r) => !w || !r || r < 1 ? 0 : r === 1 ? w : w * (1 + Math.min(r, 12) / 30);
  const isWork = s => s.done && !s.warm;
  const volume = w => (w.ex || []).reduce((a, e) => a + e.sets.filter(isWork).reduce((b, s) => b + (s.w || 0) * (s.r || 0), 0), 0);
  const setCount = w => (w.ex || []).reduce((a, e) => a + e.sets.filter(isWork).length, 0);

  // Sätze je Muskel: Hauptmuskel zählt 1, Nebenmuskel 0,5
  function muscleSets(workouts, from, to, byId) {
    const out = {};
    for (const w of workouts) if (w.date >= from && w.date <= to) for (const e of w.ex || []) {
      const x = byId(e.id); if (!x) continue;
      const n = e.sets.filter(isWork).length;
      out[x.m] = (out[x.m] || 0) + n;
      for (const s of x.sec || []) out[s] = (out[s] || 0) + n / 2;
    }
    return out;
  }

  // Letzte Einheit einer Übung
  function lastSets(workouts, exId, beforeId) {
    for (const w of [...workouts].sort((a, b) => b.start - a.start)) {
      if (w.id === beforeId) continue;
      const e = (w.ex || []).find(e => e.id === exId && e.sets.some(isWork));
      if (e) return { date: w.date, sets: e.sets.filter(isWork) };
    }
    return null;
  }

  // Doppelte Progression: erst Wiederholungen, dann Gewicht
  function suggest(ex, plan, last) {
    if (!last) return null;
    const top = Math.max(...last.sets.map(s => s.w || 0));
    const atTop = last.sets.filter(s => (s.w || 0) === top);
    const minR = Math.min(...atTop.map(s => s.r || 0));
    const full = atTop.length >= Math.min(plan.sets, last.sets.length) && minR >= plan.hi;
    if (full && ex.inc && top > 0) return { w: top + ex.inc, r: plan.lo, why: `Alle Sätze mit ${plan.hi} Wdh. geschafft, also mehr Gewicht.` };
    if (full) return { w: top, r: minR + 1, why: 'Oberes Ende erreicht, eine Wiederholung mehr.' };
    return { w: top, r: Math.min(plan.hi, Math.max(plan.lo, minR + 1)), why: 'Gleiches Gewicht, eine Wiederholung mehr als zuletzt.' };
  }

  const history = (workouts, exId) => workouts.map(w => {
    const e = (w.ex || []).find(e => e.id === exId); if (!e) return null;
    const s = e.sets.filter(isWork); if (!s.length) return null;
    const best = s.reduce((a, b) => e1rm(b.w, b.r) > e1rm(a.w, a.r) || (!a.w && !b.w && b.r > a.r) ? b : a);
    return { date: w.date, start: w.start, best, e1: r1(e1rm(best.w, best.r)), reps: Math.max(...s.map(x => x.r || 0)), vol: s.reduce((a, x) => a + (x.w || 0) * (x.r || 0), 0) };
  }).filter(Boolean).sort((a, b) => a.start - b.start);

  // Neue Bestwerte einer Einheit gegenüber allen früheren
  function records(workouts, w) {
    const prev = workouts.filter(x => x.id !== w.id && x.start < w.start), out = [];
    for (const e of w.ex || []) {
      const now = history([w], e.id)[0], old = history(prev, e.id);
      if (!now || !old.length) continue;
      if (now.e1 > 0) { const b = Math.max(...old.map(h => h.e1)); if (now.e1 > b + 0.05) out.push({ id: e.id, best: now.best, e1: now.e1, before: b }); }
      else { const b = Math.max(...old.map(h => h.reps)); if (now.reps > b) out.push({ id: e.id, best: { w: 0, r: now.reps }, reps: now.reps, before: b }); }
    }
    return out;
  }

  const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
  function plates(total, bar = 20) {
    let side = (total - bar) / 2; const out = [];
    if (side < 0) return { list: [], rest: 0, under: true };
    for (const p of PLATES) while (side >= p - 1e-9) { out.push(p); side -= p; }
    return { list: out, rest: r1(side * 2) };
  }

  const GOALS = { muskel: 'Muskeln aufbauen', kraft: 'Stärker werden', abnehmen: 'Fett verlieren', fit: 'Fit bleiben' };
  const ACT = { 1.4: 'Meist sitzend', 1.55: 'Teils auf den Beinen', 1.75: 'Körperlich aktiv' };

  // Grundumsatz nach Mifflin-St Jeor. Das Ziel liegt nie unter dem Grundumsatz.
  function targets(p) {
    const base = 10 * p.kg + 6.25 * p.cm - 5 * p.age;
    const bmr = base + (p.sex === 'm' ? 5 : p.sex === 'w' ? -161 : -78);
    // Gelernter Bedarf aus eigenen Daten, sonst Formel. Ändert sich das Gewicht, wandert er mit
    const tdee = p.need ? p.need.v + (bmr - p.need.bmr) * 1.4 : bmr * (p.act || 1.4) + (p.days || 3) * 40;
    const bmi = p.kg / (p.cm / 100) ** 2;
    const noCut = !!p.noCut || (p.goal === 'abnehmen' && (p.age < 18 || bmi < 20));
    const sty = typeof STYLES === 'undefined' ? null : STYLES[p.style];
    const f = noCut ? 1 : sty ? sty.f : { muskel: 1.1, kraft: 1.05, abnehmen: 0.83, fit: 1 }[p.goal] || 1;
    // Zielgewicht mit Tempo in Prozent des Körpergewichts pro Woche. Erreicht heißt: Gewicht halten
    // Phase aus dem Zyklus geht vor: Aufbau, Diät oder Halten mit Tempo in Prozent pro Woche
    const cy = p.cyc && p.age >= 18 && !p.noCut && !p.lowP && !(p.cyc.t === 'cut' && bmi < 18.5) ? p.cyc : null, cd = !cy ? 0 : (cy.t === 'cut' ? -1 : cy.t === 'up' ? 1 : 0) * cy.pace / 100 * p.kg * 1100;
    const dir = p.aim ? Math.sign(p.aim.kg - p.kg) : 0, near = p.aim && Math.abs(p.aim.kg - p.kg) < .5, aim = !cy && p.aim && !(noCut && dir < 0) && !p.noCut && p.age >= 18, delta = cy ? cd : aim && !near ? dir * p.aim.pace / 100 * p.kg * 1100 : 0;
    const kcal = Math.round(Math.max(aim || cy ? Math.max(tdee * .75, Math.min(tdee * 1.2, tdee + delta)) : tdee * f, bmr) / 10) * 10;
    const ref = Math.min(p.kg, 25 * (p.cm / 100) ** 2 + 0.25 * Math.max(0, p.kg - 25 * (p.cm / 100) ** 2));
    // Verteilung nach Ziel und Phase: Eiweiß und Fett je Kilogramm, der Rest sind Kohlenhydrate
    const fd = sty?.food || (p.goal === 'abnehmen' ? 'light' : 'prot'), less = delta < 0 && !near, pkg = sty ? sty.pr : { fit: 1.6, abnehmen: 2 }[p.goal] || 1.8;
    const pr = Math.round(ref * (p.lowP ? 0.8 : less ? Math.max(pkg, fd === 'prot' || fd === 'light' ? 2.2 : 2) : pkg) / 5) * 5;
    const fat = Math.round(Math.max(ref * (less || fd === 'carb' ? .8 : .9), kcal * ({ carb: .22, mix: .28 }[fd] || .25) / 9) / 5) * 5;
    const carb = Math.max(50, Math.round((kcal - pr * 4 - fat * 9) / 4 / 5) * 5);
    return { kcal, p: pr, c: carb, f: fat, bmr: Math.round(bmr), tdee: Math.round(tdee), noCut, bmi: r1(bmi), ...((aim || cy) && { wk: near && !cy || cy && !cd ? 0 : r1((Math.max(tdee * .75, Math.min(tdee * 1.2, tdee + delta), bmr) - tdee) / 1100 * 100) / 100 }) };
  }

  // Tagesziel: errechneter Bedarf, eigene Kalorien und eigene Verteilung in Prozent (p, c, f)
  const grams = (kcal, s) => ({ p: Math.round(kcal * s.p / 400), c: Math.round(kcal * s.c / 400), f: Math.round(kcal * s.f / 900) });
  function goal(p) { const t = { ...targets(p), ...(p.own || {}) }; return p.split ? { ...t, ...grams(t.kcal, p.split), split: true } : t; }

  const sum = list => list.reduce((a, e) => ({ k: a.k + (e.k || 0), p: a.p + (e.p || 0), c: a.c + (e.c || 0), f: a.f + (e.f || 0) }), { k: 0, p: 0, c: 0, f: 0 });
  const portion = (food, g) => ({ k: Math.round(food.k * g / 100), p: r1(food.p * g / 100), c: r1(food.c * g / 100), f: r1(food.f * g / 100) });
  function recipeSum(r, foodBy) {
    const t = sum(r.ing.map(i => Array.isArray(i) ? (foodBy(i[0]) ? portion(foodBy(i[0]), i[1]) : {}) : i));
    const n = r.serv || 1;
    return { k: Math.round(t.k / n), p: Math.round(t.p / n), c: Math.round(t.c / n), f: Math.round(t.f / n) };
  }

  // Gewichtstrend: Steigung je Woche über die letzten Tage (lineare Regression)
  function weightTrend(points) {
    if (points.length < 4) return null;
    const x = points.map(p => diffDays(points[0].date, p.date)), y = points.map(p => p.kg), n = x.length;
    if (x[n - 1] < 10) return null;
    const mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n;
    const den = x.reduce((a, v) => a + (v - mx) ** 2, 0); if (!den) return null;
    return x.reduce((a, v, i) => a + (v - mx) * (y[i] - my), 0) / den * 7;
  }

  // Wochen in Folge mit erreichtem Trainingsziel (laufende Woche zählt, sobald sie voll ist)
  function weekStreak(workouts, goal, now = today()) {
    const c = {}; for (const w of workouts) { const k = weekStart(w.date); c[k] = (c[k] || 0) + 1; }
    let k = weekStart(now), n = 0;
    if ((c[k] || 0) >= goal) n++;
    k = addDays(k, -7);
    while ((c[k] || 0) >= goal) { n++; k = addDays(k, -7); }
    return n;
  }

  // Trainingsplan aus Text: "Push" als Zeile = Tag, "Bankdrücken 4x8-10" = Übung
  const norm = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]/g, '');
  const ALIAS = { bankdruecken: 'bench', benchpress: 'bench', kniebeugen: 'squat', squats: 'squat', beugen: 'squat', schulterdruecken: 'dbpress', ohp: 'ohp', militarypress: 'ohp', overheadpress: 'ohp', rudern: 'cablerow', latziehen: 'latpull', latzugbreit: 'latpull', bizepscurls: 'dbcurl', curls: 'dbcurl', trizepsdruecken: 'pushdown', trizeps: 'pushdown', bizeps: 'dbcurl', schraegbank: 'incdb', butterfly: 'pecdeck', fliegende: 'fly', wadenheben: 'calfstand', waden: 'calfstand', beinbeuger: 'legcurl', plank: 'plank', planks: 'plank', deadlift: 'deadlift', rdl: 'rdl', hipthrusts: 'hipthrust', legpress: 'legpress', situps: 'crunch', bauch: 'cablecrunch', klimmzug: 'pullup', pullups: 'pullup', liegestuetz: 'pushup', pushups: 'pushup', seitheber: 'lateral', facepull: 'facepull' };
  function matchExercise(name, list) {
    const q = norm(name); if (!q) return null;
    const exact = list.find(e => norm(e.name) === q); if (exact) return exact;
    if (ALIAS[q]) return list.find(e => e.id === ALIAS[q]) || null;
    const c = list.filter(e => { const n = norm(e.name); return n.length > 4 && q.length > 4 && (n.startsWith(q) || q.startsWith(n) || n.includes(q)); });
    return c.sort((a, b) => Math.abs(norm(a.name).length - q.length) - Math.abs(norm(b.name).length - q.length))[0] || null;
  }
  function parsePlan(text, list) {
    const days = []; let cur = null;
    const day = n => { cur = { name: n, ex: [] }; days.push(cur); };
    for (let line of text.split(/\n/)) {
      line = line.replace(/^[\s\-*•·]+/, '').replace(/^\d+[.)]\s+/, '').trim(); if (!line) continue;
      const a = line.match(/^(.*?)[\s:,–-]*\(?(\d{1,2})\s*(?:x|×|\*|sätze\s*(?:à|a|mit|x)?|sets?\s*(?:of|x)?)\s*(\d{1,3})(?:\s*(?:-|–|bis)\s*(\d{1,3}))?/i);
      if (a && a[1].trim()) {
        if (!cur) day('Tag 1');
        const lo = +a[3], hi = +(a[4] || a[3]), m = matchExercise(a[1], list);
        const pause = line.slice(a[0].length).match(/(\d{1,3})\s*(sekunden|sek|s|minuten|min)(?![a-zä])/i);
        cur.ex.push({ id: m?.id || null, name: a[1].trim(), sets: Math.min(10, Math.max(1, +a[2])), lo: Math.min(lo, hi), hi: Math.max(lo, hi), rest: pause ? Math.max(15, Math.min(600, +pause[1] * (/^m/i.test(pause[2]) ? 60 : 1))) : 90 });
      } else {
        const m = matchExercise(line, list), head = /[:]$/.test(line) || /^(tag|day|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|push|pull|beine|legs|ober|unter|ganz|upper|lower|full)/i.test(line);
        if (m && !head && cur) cur.ex.push({ id: m.id, name: line, sets: 3, lo: 8, hi: 12, rest: 90 });
        else day(line.replace(/:$/, '').slice(0, 40));
      }
    }
    return days.filter(d => d.ex.length);
  }

  // Uhr-Daten aus Text oder CSV: Datum, Schritte, Schlaf (7:30, 7,5 h oder Minuten)
  function parseHealth(text, now = today()) {
    const out = {};
    for (const line of text.split(/\n|\r/)) {
      let l = line.trim(); if (!l) continue;
      let date = null, m;
      if ((m = l.match(/(20\d\d)-(\d\d)-(\d\d)/))) date = `${m[1]}-${m[2]}-${m[3]}`;
      else if ((m = l.match(/\b(\d{1,2})\.(\d{1,2})\.(20\d\d|\d\d)?/))) { const y = m[3] ? (m[3].length === 2 ? '20' + m[3] : m[3]) : now.slice(0, 4); date = `${y}-${pad(+m[2])}-${pad(+m[1])}`; }
      else if (/gestern/i.test(l)) date = addDays(now, -1);
      if (m) l = l.replace(m[0], ' ');
      date = date || now; if (date > now) continue;
      const o = {};
      if ((m = l.match(/(\d{1,2})\s*(?::|h|std\.?|stunden)\s*(\d{1,2})(?!\d)/i))) o.sleep = +m[1] * 60 + +m[2];
      else if ((m = l.match(/(\d{1,2}(?:[.,]\d{1,2})?)\s*(?:h|std|stunden)/i))) o.sleep = Math.round(num(m[1]) * 60);
      else if ((m = l.match(/(\d{2,3})\s*min/i))) o.sleep = +m[1];
      if (m) l = l.replace(m[0], ' ');
      if ((m = l.match(/(?<!\d)(\d{1,3}(?:[.\s]\d{3})+|\d{3,6})(?!\d)/))) o.steps = +m[1].replace(/[.\s]/g, '');
      if (o.steps > 120000) delete o.steps;
      if (o.sleep > 1080) delete o.sleep;
      if (o.steps != null || o.sleep != null) out[date] = { ...out[date], ...o };
    }
    return out;
  }

  // Antwort des Uhr-Connectors: Zeilen mit Datum, dazu steps (Tageswert) und asleep_min (Nacht, Datum des Aufwachens)
  function parseWatch(blocks, now = today()) {
    const days = {}; let text = '';
    const walk = (v, depth) => {
      if (!v || typeof v !== 'object' || depth > 6) return;
      if (Array.isArray(v)) return v.forEach(x => walk(x, depth + 1));
      const d = String(v.date ?? v.wake_date ?? v.local_date ?? '').match(/^20\d\d-\d\d-\d\d/)?.[0];
      if (d && d <= now) {
        const o = days[d] || {}, st = Number(v.steps), sl = Number(v.asleep_min);
        if (v.steps != null && Number.isFinite(st) && st > 0 && st <= 120000) o.steps = Math.round(st);
        if (v.asleep_min != null && Number.isFinite(sl) && sl >= 30 && sl <= 1080) o.sleep = Math.round(sl);
        if (o.steps != null || o.sleep != null) days[d] = o;
      }
      for (const k in v) if (typeof v[k] === 'object') walk(v[k], depth + 1);
    };
    for (const b of blocks) { if (typeof b !== 'string') { walk(b, 0); continue; } try { walk(JSON.parse(b), 0); } catch { text += b + '\n'; } }
    const app = /no apps are connected/i.test(text), plan = /no plan yet|start the free|plan was not active|no active plan/i.test(text);
    return { days, setup: !Object.keys(days).length && (app || plan) ? { app, plan } : null };
  }
  // Rohdaten vom Handy zu Tageswerten. Überlappende Schlafphasen mehrerer Quellen zählen nur einmal,
  // eine Nacht gehört zum Tag des Aufwachens (alles ab 18 Uhr zählt zum nächsten Tag).
  function healthRows(steps, sleep) {
    const rows = {}, H = 36e5, nights = {};
    for (const s of steps) { const v = Math.round(s.value); if (v > 0) { const d = iso(new Date(new Date(s.startDate).getTime() + 12 * H)); (rows[d] ||= { date: d }).steps = (rows[d].steps || 0) + v; } }
    for (const s of sleep) for (const p of s.stages?.length ? s.stages : [{ ...s, stage: s.sleepState || 'asleep' }]) {
      const a = +new Date(p.startDate), b = +new Date(p.endDate); if (!(b > a) || b - a > 24 * H || p.stage === 'awake') continue;
      const n = nights[iso(new Date(a + 6 * H))] ||= { asleep: [], inBed: [] }; n[p.stage === 'inBed' ? 'inBed' : 'asleep'].push([a, b]);
    }
    for (const d in nights) {
      const parts = (nights[d].asleep.length ? nights[d].asleep : nights[d].inBed).sort((x, y) => x[0] - y[0]); let sum = 0, end = 0;
      for (const [a, b] of parts) { if (b > end) sum += b - Math.max(a, end); end = Math.max(end, b); }
      (rows[d] ||= { date: d }).asleep_min = Math.round(sum / 6e4);
    }
    return Object.values(rows);
  }
  // Übernimmt Uhrwerte nur in leere oder früher von der Uhr gefüllte Felder
  function mergeWatch(d, v) {
    const src = { ...(d.src || {}) }, p = {};
    for (const k of ['steps', 'sleep']) if (v[k] != null && (d[k] == null || src[k] === 'uhr') && d[k] !== v[k]) { p[k] = v[k]; src[k] = 'uhr'; }
    return Object.keys(p).length ? { ...p, src } : null;
  }

  // Empfehlungen aus den eigenen Daten, wichtigste zuerst
  function advice(ctx) {
    const { profile: p, workouts, days, plan, byId, target, now = today() } = ctx, out = [];
    const since = addDays(now, -6), recent = workouts.filter(w => w.date >= since && w.ex);
    const d = days[now] || {}, sleep = d.sleep;
    if (sleep && sleep < 360) out.push({ id: 'sleep', pr: 9, t: 'Kurze Nacht, heute etwas weniger', b: `Du hast ${fmtMin(sleep)} geschlafen. Lass bei jeder Übung einen Satz weg und behalte die Technik im Blick.`, a: 'startlight', l: 'Leichter starten' });
    const wt = Object.entries(days).filter(([k, v]) => v.kg && k >= addDays(now, -27)).map(([date, v]) => ({ date, kg: v.kg })).sort((a, b) => a.date < b.date ? -1 : 1);
    const tr = weightTrend(wt);
    if (tr != null) {
      const pct = tr / p.kg * 100, s = `${tr > 0 ? '+' : '−'}${String(Math.abs(r1(tr))).replace('.', ',')} kg pro Woche`;
      if (pct < -1) out.push({ id: 'fast', pr: 10, t: 'Dein Gewicht fällt sehr schnell', b: `${s} kostet Kraft und Muskeln. Iss etwa 200 kcal mehr am Tag.`, a: 'kcal', d: 200, l: '200 kcal mehr einplanen' });
      else if ((p.goal === 'muskel' || p.goal === 'kraft') && pct < 0.05 && wt.length >= 6) out.push({ id: 'slow', pr: 7, t: 'Für den Aufbau fehlt etwas Energie', b: `Dein Gewicht steht (${s}). Mit etwa 150 kcal mehr am Tag baust du leichter Muskeln auf.`, a: 'kcal', d: 150, l: '150 kcal mehr einplanen' });
      else if (p.goal === 'muskel' && pct > 0.6) out.push({ id: 'bulk', pr: 6, t: 'Du nimmst schneller zu als nötig', b: `${s}. Rund 150 kcal weniger reichen für den Muskelaufbau.`, a: 'kcal', d: -150, l: '150 kcal weniger einplanen' });
    }
    const logged = [1, 2, 3, 4, 5].map(i => days[addDays(now, -i)]).filter(x => x?.food?.length > 1);
    if (logged.length >= 2) {
      const avg = logged.reduce((a, x) => a + sum(x.food).p, 0) / logged.length;
      if (avg < target.p * 0.85) out.push({ id: 'protein', pr: 8, t: 'Mehr Eiweiß einplanen', b: `Zuletzt waren es im Schnitt ${Math.round(avg)} g von ${target.p} g am Tag. Ein eiweißreiches Rezept schließt die Lücke.`, a: 'proteinrecipes', l: 'Rezepte ansehen' });
    }
    if (recent.length >= Math.max(2, (p.days || 3) - 1)) {
      // Schnitt aus zwei Wochen, damit ein verschobenes Training keinen Alarm auslöst
      const ms = muscleSets(workouts, addDays(now, -13), now, byId), two = workouts.some(w => w.date < since && w.date >= addDays(now, -13));
      const low = ['ruecken', 'brust', 'quad', 'hams', 'schulter'].map(m => [m, r1((ms[m] || 0) / 2)]).sort((a, b) => a[1] - b[1])[0];
      if (two && low[1] < ((p.days || 3) < 3 ? 4 : 6)) out.push({ id: 'muscle', pr: 5, t: `${MUSCLES[low[0]]} kommt zu kurz`, b: `Zuletzt waren es etwa ${String(low[1]).replace('.', ',')} Sätze pro Woche. Gut sind etwa 10 bis 20.`, a: 'addmuscle', m: low[0], l: 'Übung ergänzen' });
    }
    for (const id of new Set(recent.flatMap(w => w.ex.map(e => e.id)))) {
      const h = history(workouts, id).slice(-5); if (h.length < 5 || !h[0].e1) continue;
      if (Math.max(...h.slice(1).map(x => x.e1)) <= h[0].e1) { out.push({ id: 'stall', pr: 4, t: `${byId(id)?.name} steht still`, b: `Seit vier Einheiten gibt es keinen neuen Bestwert. Nimm einmal 10 % weniger Gewicht und arbeite dich wieder hoch.`, a: 'exercise', x: id, l: 'Verlauf ansehen' }); break; }
    }
    const st = [1, 2, 3, 4, 5].map(i => days[addDays(now, -i)]?.steps).filter(x => x > 0), goal = p.stepGoal || 8000;
    if (st.length >= 3) { const a = st.reduce((x, y) => x + y) / st.length; if (a < goal * 0.75) out.push({ id: 'steps', pr: 3, t: 'Ein Spaziergang mehr hilft', b: `Im Schnitt waren es ${Math.round(a / 100) * 100} Schritte am Tag. 20 Minuten Gehen bringen etwa 2.000 dazu.`, l: null }); }
    if (!workouts.length && plan) out.push({ id: 'first', pr: 2, t: 'Starte leicht', b: 'Wähle in der ersten Woche Gewichte, bei denen du am Ende noch zwei bis drei Wiederholungen schaffen würdest. Danach schlägt dir die App jede Steigerung vor.', l: null });
    return out.sort((a, b) => b.pr - a.pr);
  }
  const fmtMin = m => `${Math.floor(m / 60)} h ${pad(Math.round(m % 60))}`;

  function recommendTemplate(p) {
    if (p.eq === 'kg') return p.days >= 4 ? 'kg-ul4' : 'kg-full';
    if (p.eq === 'kh') return p.days >= 4 ? 'kh-ul4' : 'kh-full';
    return { 2: 'gym-full2', 3: 'gym-full3', 4: 'gym-ul4', 5: 'gym-5', 6: 'gym-ppl6' }[p.days] || 'gym-full3';
  }
  function buildPlan(tplId, goal) {
    const t = TEMPLATES.find(t => t.id === tplId), n = {};
    return { id: 'p' + Date.now().toString(36), name: t.name, days: t.days.map((k, i) => {
      const [name, ex] = DAYS[t.eq][k]; n[name] = (n[name] || 0) + 1;
      return { id: 'd' + i, name: t.days.filter(x => x === k).length > 1 ? `${name} ${n[name]}` : name, ex: ex.map(([id, sets, lo, hi, rest], j) => {
        const heavy = goal === 'kraft' && j === 0 && t.eq === 'gym' && lo >= 6;
        return { id, sets: heavy ? sets + 1 : sets, lo: heavy ? 4 : lo, hi: heavy ? 6 : hi, rest: heavy ? 180 : rest };
      }) };
    }) };
  }
  const nextDay = (plan, workouts) => {
    if (!plan?.days.length) return null;
    const last = [...workouts].sort((a, b) => b.start - a.start).find(w => w.planId === plan.id && plan.days.some(d => d.id === w.dayId));
    if (!last) return plan.days[0];
    return plan.days[(plan.days.findIndex(d => d.id === last.dayId) + 1) % plan.days.length];
  };

  return { iso, parse, addDays, today, weekStart, diffDays, num, r1, pad, e1rm, isWork, volume, setCount, muscleSets, lastSets, suggest, history, records, plates, GOALS, ACT, targets, goal, grams, sum, portion, recipeSum, weightTrend, weekStreak, parsePlan, matchExercise, parseHealth, parseWatch, mergeWatch, healthRows, advice, recommendTemplate, buildPlan, nextDay, fmtMin, norm };
})();
