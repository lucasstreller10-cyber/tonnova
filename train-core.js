// Trainingsplan nach Vorgaben, Cardio- und Mobility-Einheiten. Feste Regeln, keine Oberfläche (in Node testbar)
const Train = (() => {
  const w = s => s.split(' ').filter(Boolean);
  // Je Bewegungsmuster die passenden Übungen, beste zuerst
  const POOL = {
    gym: { squat: 'squat legpress hack bss goblet frontsquat', squat2: 'legpress bss hack lunge', hinge: 'rdl deadlift hipthrust dbrdl', hpush: 'bench dbbench chestpress', ipush: 'incdb incbench chestpress', vpush: 'dbpress machpress ohp', hrow: 'cablerow row machrow dbrow tbar', vpull: 'latpull pullup chinup', chest: 'fly pecdeck', side: 'lateral cablelat', rear: 'facepull reardelt', bi: 'dbcurl cablecurl hammer curl preacher', tri: 'pushdown overheadtri dbtri skull', quad: 'legext', ham: 'legcurl lyingcurl', glute: 'hipthrust abduct glutebridge', calf: 'calfstand calfsit', core: 'cablecrunch plank legraise deadbug' },
    kh: { squat: 'goblet bss lunge', squat2: 'bss lunge goblet', hinge: 'dbrdl glutebridge', hpush: 'dbbench pushup', ipush: 'incdb decpush', vpush: 'dbpress pike', hrow: 'dbrow superman', vpull: 'reardelt', chest: 'pushup', side: 'lateral', rear: 'reardelt', bi: 'dbcurl hammer', tri: 'dbtri closepush', quad: 'lunge bwsquat', ham: 'slidecurl', glute: 'glutebridge', calf: 'calfbw', core: 'plank deadbug crunch' },
    kg: { squat: 'bwsquat bwlunge', squat2: 'bwlunge bwsquat', hinge: 'slidecurl glutebridge', hpush: 'pushup', ipush: 'decpush', vpush: 'pike', hrow: 'invrow superman', vpull: 'pullup chinup superman', chest: '', side: '', rear: 'superman', bi: '', tri: 'closepush', quad: 'bwlunge', ham: 'glutebridge', glute: 'glutebridge', calf: 'calfbw', core: 'plank deadbug crunch' }
  };
  const EASY = new Set(w('legpress goblet dbrdl chestpress dbbench incdb machpress cablerow machrow latpull pecdeck legcurl plank deadbug glutebridge invrow superman pushup bwsquat')), HARD = new Set(w('pullup chinup decpush deadlift frontsquat dips skull'));
  const AVOID = { schulter: ['Schulter', w('bench incbench ohp dips skull overheadtri pike dbpress machpress decpush pullup')], knie: ['Knie', w('squat hack frontsquat bss lunge legext bwlunge bwsquat goblet')], ruecken: ['Unterer Rücken', w('deadlift row squat frontsquat tbar rdl dbrdl superman legraise ohp')] };
  const DAY = {
    fullA: ['Ganzkörper A', 'full', 'squat hpush hrow ham side core tri bi calf'], fullB: ['Ganzkörper B', 'full', 'hinge vpull ipush quad vpush core bi calf tri'], fullC: ['Ganzkörper C', 'full', 'squat2 hrow vpush glute hpush rear core calf bi'],
    upA: ['Oberkörper A', 'up', 'hpush hrow vpush vpull tri bi side rear'], loA: ['Unterkörper A', 'lo', 'squat hinge quad ham calf core glute'], upB: ['Oberkörper B', 'up', 'vpull ipush hrow side chest bi tri rear'], loB: ['Unterkörper B', 'lo', 'hinge squat2 glute ham calf core quad'],
    push: ['Push', 'push', 'hpush ipush vpush side tri chest'], pull: ['Pull', 'pull', 'vpull hrow rear bi core'], legs: ['Beine', 'legs', 'squat hinge squat2 ham calf core']
  };
  const SPLITS = { full: ['Ganzkörper', w('fullA fullB fullC')], ul: ['Ober- und Unterkörper', w('upA loA upB loB')], ppl: ['Push Pull Beine', w('push pull legs')], mix: ['Ober-/Unterkörper plus Push Pull Beine', w('upA loA push pull legs')] };
  const FOCUS = { brust: ['Brust', 'chest hpush ipush', 'full up push'], ruecken: ['Rücken', 'hrow vpull', 'full up pull'], schulter: ['Schultern', 'side vpush rear', 'full up push'], arme: ['Arme', 'bi tri', 'full up push pull'], beine: ['Beine', 'quad ham squat squat2', 'full lo legs'], po: ['Gesäß', 'glute hinge', 'full lo legs'], bauch: ['Bauch', 'core', 'full up lo pull legs'] };
  const LEVEL = { 1: 'Einsteiger', 2: 'Fortgeschritten', 3: 'Erfahren' }, BIG = new Set(w('squat squat2 hinge hpush ipush vpush hrow vpull'));
  const BW = { plank: [30, 60], pullup: [4, 10], chinup: [4, 10], invrow: [6, 15], pike: [6, 12], decpush: [6, 15], pushup: [8, 20], closepush: [6, 15], bwsquat: [15, 25], bwlunge: [10, 20], calfbw: [12, 20], glutebridge: [12, 20], slidecurl: [8, 15], legraise: [8, 15] };
  function reps(id, slot, goal, lvl, first) {
    if (BW[id]) return BW[id]; if (!BIG.has(slot)) return slot === 'side' || slot === 'rear' || slot === 'calf' ? [12, 15] : [10, 15];
    if (goal === 'kraft') return first ? (lvl === 1 ? [5, 8] : [4, 6]) : [6, 10]; return goal === 'muskel' ? (first && lvl > 1 ? [6, 8] : [8, 12]) : [8, 12];
  }
  const autoSplit = o => o.eq !== 'gym' ? (o.days >= 4 ? 'ul' : 'full') : o.days <= 3 ? 'full' : o.days === 4 || o.lvl === 1 ? 'ul' : o.days === 5 ? 'mix' : 'ppl';
  const secs = d => d.ex.reduce((a, e) => a + e.sets * (40 + e.rest), 0);

  // o: goal, days, eq, min, lvl, split, focus[], avoid[], cardio (Einheiten), sport, mob ('' | warm | tag | beides), seed
  function plan(o) {
    o = { goal: 'fit', days: 3, eq: 'gym', min: 60, lvl: 2, split: 'auto', focus: [], avoid: [], cardio: 0, sport: 'Laufen', mob: '', seed: 0, ...o };
    const key = o.split === 'auto' || !SPLITS[o.split] || (o.split === 'ppl' && o.eq !== 'gym') ? autoSplit(o) : o.split, sp = SPLITS[key], ban = new Set(o.avoid.flatMap(a => AVOID[a]?.[1] || [])), pools = POOL[o.eq], used = {}, warm = o.mob === 'warm' || o.mob === 'beides' ? 5 : 0, budget = (o.min - warm) * 60;
    // Die Tage laufen reihum. Bei zwei Tagen Ganzkörper reichen A und B, bei einer Sechserwoche kommt jeder Tag zweimal.
    const n = key === 'full' ? Math.max(o.days, 2) : Math.max(o.days, sp[1].length), keys = Array.from({ length: n }, (_, i) => sp[1][i % sp[1].length]);
    const days = keys.map((k, i) => {
      const [name, type, list] = DAY[k]; let slots = w(list);
      const fs = o.focus.filter(f => FOCUS[f] && w(FOCUS[f][2]).includes(type)), hot = new Set(fs.flatMap(f => w(FOCUS[f][1])));
      for (const f of fs) { const s = w(FOCUS[f][1]).find(s => pools[s] && (slots.indexOf(s) > 2 || !slots.includes(s))); if (s) { slots = slots.filter(x => x !== s); slots.splice(2, 0, s); } }
      const ex = [], have = new Set();
      for (const s of slots) {
        const c = w(pools[s] || '').filter(id => !ban.has(id) && !have.has(id) && !(o.lvl === 1 && HARD.has(id))); if (!c.length) continue;
        const id = c.map((id, j) => [id, (used[id] || 0) * 10 + j + (o.lvl === 1 && !EASY.has(id) ? 5 : 0) + ((o.seed * 7 + i * 3 + j * 5) % 3) * (o.seed ? 1.6 : 0)]).sort((a, b) => a[1] - b[1])[0][0];
        const big = BIG.has(s), first = !ex.length, [lo, hi] = reps(id, s, o.goal, o.lvl, first && big);
        let rest = big ? { kraft: first ? 180 : 150, muskel: 120, abnehmen: 90, fit: 90 }[o.goal] : o.goal === 'kraft' || o.goal === 'muskel' ? 75 : 60; if (o.min <= 45 && rest > 75) rest -= o.goal === 'kraft' && first ? 0 : 30;
        const e = { id, sets: Math.min(o.min <= 30 ? 3 : 5, (big ? (o.lvl === 3 || (o.lvl === 2 && first) ? 4 : 3) : o.lvl === 1 ? 2 : 3) + (hot.has(s) && o.min > 30 ? 1 : 0)), lo, hi, rest };
        if (ex.length > 2 && secs({ ex: [...ex, e] }) > budget) { if (secs({ ex: [...ex, { ...e, sets: 2 }] }) > budget) continue; e.sets = 2; }
        ex.push(e); have.add(id); used[id] = (used[id] || 0) + 1; if (ex.length >= (o.lvl === 1 ? 6 : 8)) break;
      }
      // Bleibt Zeit, bekommen Übungen mit zwei Sätzen einen dritten
      for (const e of ex) if (e.sets < 3) { e.sets++; if (secs({ ex }) > budget) e.sets--; }
      while (secs({ ex }) > budget && ex.some(e => e.sets > 2)) ex.reduce((a, b) => b.sets >= a.sets ? b : a).sets--;
      return { id: 'd' + i, name, ex, ...(warm && { warm }) };
    });
    // Gleiche Namen durchnummerieren
    const c = {}, dup = keys.filter((k, i) => keys.indexOf(k) !== i); days.forEach((d, i) => { if (dup.includes(keys[i])) d.name += ` ${c[keys[i]] = (c[keys[i]] || 0) + 1}`; });
    const extra = [], modes = o.goal === 'abnehmen' || o.goal === 'fit' ? ['locker', 'intervall', 'locker'] : ['locker', 'locker', 'intervall'], cm = Math.max(20, Math.min(o.lvl === 1 ? 30 : 45, o.min));
    for (let i = 0; i < o.cardio; i++) { const mode = o.sport === 'Laufen' && o.lvl === 1 ? 'gehlauf' : modes[i] === 'intervall' && o.lvl === 1 ? 'locker' : modes[i]; extra.push({ id: 'c' + i, kind: 'cardio', name: title(o.sport, mode), sport: o.sport, mode, min: mode === 'intervall' ? Math.min(30, cm) : cm, lvl: o.lvl, ex: [] }); }
    if (o.mob === 'tag' || o.mob === 'beides') extra.push({ id: 'm0', kind: 'mob', name: 'Mobility', routine: 'ganz', min: 15, ex: [] });
    // Cardio und Mobility gleichmäßig zwischen die Krafttage legen
    const all = []; let x = 0; days.forEach((d, i) => { all.push(d); while (x < extra.length && (x + 1) * days.length <= (i + 1) * extra.length) all.push(extra[x++]); }); all.push(...extra.slice(x));
    return { id: 'p' + Date.now().toString(36), name: `${sp[0]} ${o.days}×`, split: key, lvl: o.lvl, week: Math.min(7, o.days + extra.length), auto: 1, days: all };
  }
  // Sätze pro Muskel und Woche, die ein Plan bringt. Nebenmuskeln zählen halb.
  function weekSets(p, perWeek, byId) { const out = {}, st = p.days.filter(d => !d.kind); for (const d of st) for (const e of d.ex) { const x = byId(e.id); if (!x) continue; const n = e.sets * perWeek / st.length; out[x.m] = (out[x.m] || 0) + n; for (const s of x.sec || []) out[s] = (out[s] || 0) + n / 2; } return out; }

  /* Ausdauer: Blöcke mit Sekunden und Anstrengung 1 (ruhig) bis 3 (hart) */
  const CMODE = {
    locker: ['Locker', 'locker', 'Ruhiges Tempo, bei dem du dich noch unterhalten kannst.'],
    intervall: ['Intervalle', 'Intervalle', 'Kurze zügige Abschnitte mit ruhigen Pausen.'],
    tempo: ['Tempo', 'Tempo', 'Ein längerer zügiger Abschnitt, du sprichst nur noch kurze Sätze.'],
    gehlauf: ['Gehen und Laufen', 'Gehen und Laufen', 'Der sanfte Einstieg ins Laufen, im Wechsel mit Gehpausen.'],
    eigen: ['Eigene Intervalle', 'Intervalle', 'Runden, Belastung und Pause legst du fest.']
  };
  // Nach je zwei geschafften Einheiten kommt etwas dazu, gedeckelt
  function cardio(d, done = 0) {
    const up = Math.floor(done / 2), min = Math.max(5, d.min || 30), B = (n, s, lv, cue = '') => ({ n, s: Math.round(s), lv, cue });
    if (d.mode === 'locker') return [B('Locker', (min + Math.min(10, up * 2)) * 60, 1, 'Atme ruhig. Wenn du nicht mehr reden kannst, werde langsamer.')];
    if (d.mode === 'tempo') { const a = Math.min(8, min * .25), z = Math.min(5, min * .15); return [B('Einlaufen', a * 60, 1, 'Ganz ruhig anfangen.'), B('Zügig', (min - a - z + Math.min(6, up)) * 60, 2, 'Anstrengend, aber gleichmäßig.'), B('Auslaufen', z * 60, 1, 'Langsam ruhiger werden.')].map((b, i) => d.sport === 'Laufen' ? b : { ...b, n: ['Aufwärmen', 'Zügig', 'Ausklingen'][i] }); }
    const own = d.mode === 'eigen', gl = d.mode === 'gehlauf', on = own ? d.on : gl ? 60 : { 1: 45, 2: 60, 3: 120 }[d.lvl || 2], off = own ? d.off : gl ? 120 : 90, side = own ? 180 : Math.min(300, min * 12), n = own ? d.rounds : Math.max(3, Math.floor((min * 60 - 2 * side + off) / (on + off))) + Math.min(4, up);
    const out = [B('Aufwärmen', side, 1, gl ? 'Zügig gehen.' : 'Ruhig anfangen und langsam steigern.')]; for (let i = 0; i < n; i++) { out.push(B(gl ? 'Laufen' : 'Schnell', on, gl ? 2 : 3, `Runde ${i + 1} von ${n}`)); if (i < n - 1) out.push(B(gl ? 'Gehen' : 'Ruhig', off, 1, `Runde ${i + 1} von ${n}`)); } out.push(B('Ausklingen', side, 1, 'Lass den Puls langsam sinken.')); return out;
  }

  /* Mobility: [Name, Sekunden, je Seite, Hinweis] */
  const MOVE = {
    armkreis: ['Armkreisen', 30, 0, 'Große, langsame Kreise. Nach der Hälfte die Richtung wechseln.'], katzekuh: ['Katze und Kuh', 40, 0, 'Im Vierfüßlerstand den Rücken abwechselnd rund machen und sanft durchhängen lassen.'], drehschritt: ['Ausfallschritt mit Drehung', 35, 1, 'Weiter Ausfallschritt, eine Hand am Boden. Den anderen Arm zur Decke drehen und nachschauen.'], pendel: ['Beinpendel', 25, 1, 'An der Wand festhalten und das Bein locker vor und zurück schwingen.'],
    wandengel: ['Wandengel', 40, 0, 'Rücken an die Wand. Die Arme langsam nach oben und unten schieben.'], hocke: ['Tiefe Hocke', 40, 0, 'So tief es bequem geht, Fersen am Boden. Halte dich fest, wenn es hilft.'], raupe: ['Raupengang', 40, 0, 'Mit den Händen in den Liegestütz wandern und wieder zurück zu den Füßen.'], kniewand: ['Knie zur Wand', 30, 1, 'Fuß flach vor der Wand. Das Knie nach vorn schieben, die Ferse bleibt unten.'], kniehub: ['Kniehub im Stehen', 30, 0, 'Abwechselnd ein Knie locker nach oben ziehen, Oberkörper aufrecht.'],
    hueftbeuger: ['Hüftbeuger dehnen', 40, 1, 'Ein Knie am Boden, Gesäß anspannen und die Hüfte sanft nach vorn schieben.'], vier: ['Liegende Vier', 40, 1, 'In Rückenlage einen Knöchel aufs andere Knie legen und das Bein heranziehen.'], beinrueck: ['Beinrückseite im Liegen', 40, 1, 'In Rückenlage ein Bein nach oben, am Oberschenkel halten. Das Knie darf leicht gebeugt sein.'], oberschenkel: ['Oberschenkel vorn im Stehen', 30, 1, 'Ferse zum Gesäß ziehen, Knie bleiben nebeneinander.'], wade: ['Wade an der Wand', 30, 1, 'Hinteres Bein gestreckt, Ferse fest am Boden.'],
    tuer: ['Brust am Türrahmen', 30, 1, 'Unterarm an den Rahmen legen und den Oberkörper sanft wegdrehen.'], kind: ['Kindhaltung', 45, 0, 'Gesäß Richtung Fersen, die Arme lang nach vorn, ruhig in den Rücken atmen.'], bws: ['Drehung in Seitlage', 35, 1, 'Knie liegen übereinander. Den oberen Arm nach hinten öffnen, Blick folgt der Hand.'], nacken: ['Nacken zur Seite', 25, 1, 'Ohr Richtung Schulter sinken lassen, nicht ziehen.'], knieb: ['Knie zur Brust', 40, 0, 'In Rückenlage beide Knie heranziehen und sanft wiegen.'], falter: ['Schmetterling', 40, 0, 'Im Sitzen die Fußsohlen aneinander, Rücken lang machen.']
  };
  const ROUT = {
    ganz: ['Ganzer Körper', 'Einmal von oben bis unten', w('katzekuh drehschritt wandengel hueftbeuger beinrueck vier bws wade tuer kind')], huefte: ['Hüfte und Beine', 'Gut für tiefere Kniebeugen und nach dem Sitzen', w('pendel hocke hueftbeuger vier falter beinrueck oberschenkel kniewand')], schulter: ['Schultern und oberer Rücken', 'Mehr Bewegung über Kopf', w('armkreis wandengel katzekuh bws tuer kind')], ruecken: ['Rücken', 'Sanft in Bewegung kommen', w('katzekuh knieb bws kind vier hueftbeuger')],
    lauf: ['Nach dem Laufen', 'Waden, Oberschenkel und Hüfte', w('wade oberschenkel hueftbeuger beinrueck vier')], buero: ['Pause am Schreibtisch', 'Im Stehen, ohne Matte', w('nacken armkreis wandengel tuer oberschenkel wade')], warm: ['Aufwärmen', 'Dynamisch, vor dem Krafttraining', w('kniehub armkreis katzekuh hocke raupe pendel')], warmup: ['Aufwärmen Oberkörper', '', w('armkreis katzekuh wandengel raupe drehschritt')], warmlo: ['Aufwärmen Beine', '', w('kniehub pendel hocke kniewand drehschritt')]
  };
  function mobility(routine, min) {
    const list = (ROUT[routine] || ROUT.ganz)[2], end = Math.max(1, min || 10) * 60, out = []; let t = 0, i = 0;
    while (t < end - 20 && i < 60) { const [n, s, two, cue] = MOVE[list[i++ % list.length]]; for (const side of two ? [' links', ' rechts'] : ['']) { out.push({ n: n + side, s: 5, lv: 0, cue }, { n: n + side, s, lv: 1, cue }); t += s + 5; } if (t >= end - 20 || (i === list.length && t > end * .8)) break; }
    return out;
  }
  const title = (sport, mode) => mode === 'gehlauf' ? 'Gehen und Laufen' : `${sport} ${CMODE[mode][1]}`;
  const blocks = (d, done) => d.kind === 'mob' ? mobility(d.routine, d.min) : cardio(d, done), length = b => b.reduce((a, x) => a + x.s, 0);
  const warmFor = d => /unterk|bein/i.test(d.name) ? 'warmlo' : /oberk|push|pull/i.test(d.name) ? 'warmup' : 'warm';
  return { plan, weekSets, secs, blocks, length, mobility, cardio, warmFor, title, BW, SPLITS, FOCUS, AVOID, LEVEL, CMODE, ROUT, MOVE };
})();
