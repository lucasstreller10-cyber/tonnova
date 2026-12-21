// Trainingsplan nach Vorgaben, Cardio- und Mobility-Einheiten. Feste Regeln, keine Oberfläche (in Node testbar)
const Train = (() => {
  const w = s => s.split(' ').filter(Boolean);
  // Je Bewegungsmuster die passenden Übungen, beste zuerst
  const POOL = {
    gym: { squat: 'squat legpress hack bss goblet frontsquat', squat2: 'legpress bss hack lunge', hinge: 'rdl deadlift hipthrust dbrdl', hpush: 'bench dbbench chestpress', ipush: 'incdb incbench chestpress', vpush: 'dbpress machpress ohp', hrow: 'cablerow row machrow dbrow tbar', vpull: 'latpull pullup chinup', chest: 'fly pecdeck', side: 'lateral cablelat', rear: 'facepull reardelt', bi: 'dbcurl cablecurl hammer curl preacher', tri: 'pushdown overheadtri dbtri skull', quad: 'legext', ham: 'legcurl lyingcurl', glute: 'hipthrust abduct glutebridge', calf: 'calfstand calfsit', core: 'cablecrunch plank legraise deadbug' },
    kh: { squat: 'goblet bss lunge', squat2: 'bss lunge goblet', hinge: 'dbrdl glutebridge', hpush: 'dbbench pushup', ipush: 'incdb decpush', vpush: 'dbpress pike', hrow: 'dbrow superman', vpull: 'reardelt', chest: 'pushup', side: 'lateral', rear: 'reardelt', bi: 'dbcurl hammer', tri: 'dbtri closepush', quad: 'lunge bwsquat', ham: 'slidecurl', glute: 'glutebridge', calf: 'calfbw', core: 'plank deadbug crunch' },
    kg: { squat: 'bwsquat bwlunge', squat2: 'bwlunge bwsquat', hinge: 'slidecurl glutebridge', hpush: 'pushup', ipush: 'decpush', vpush: 'pike', hrow: 'invrow superman', vpull: 'pullup chinup superman', chest: '', side: '', rear: 'superman', bi: '', tri: 'closepush', quad: 'bwlunge', ham: 'glutebridge', glute: 'glutebridge', calf: 'calfbw', core: 'plank deadbug crunch' }
  };
  // Bewegungsmuster für besondere Ziele
  const XTRA = {
    gym: { power: 'boxjump broadjump', swing: 'kbswing slam', single: 'stepup bss slrdl', carry: 'farmer', anti: 'pallof sideplank deadbug birddog', lat: 'skater latlunge', nordic: 'nordic legcurl', add: 'copenhagen latlunge', sledp: 'sledpush legpress', sledl: 'sledpull cablerow', wall: 'wallball goblet', ski: 'skierg pullover', rowm: 'rowerg mclimber', bbj: 'burpeebj burpee', sand: 'sandbaglunge lunge', balance: 'onelegstand', sit: 'legpress goblet sitstand', slam: 'slam kbswing' },
    kh: { power: 'broadjump jumpsquat', swing: 'kbswing burpee', single: 'stepup bss slrdl', carry: 'farmer', anti: 'sideplank deadbug birddog', lat: 'skater latlunge', nordic: 'nordic slidecurl', add: 'copenhagen latlunge', sledp: 'jumpsquat bearcrawl', sledl: 'dbrow', wall: 'wallball goblet', ski: 'slam mclimber', rowm: 'mclimber', bbj: 'burpeebj burpee', sand: 'sandbaglunge lunge', balance: 'onelegstand', sit: 'goblet sitstand', slam: 'slam burpee' },
    kg: { power: 'broadjump jumpsquat', swing: 'burpee', single: 'stepbw bwlunge', carry: 'bearcrawl', anti: 'sideplank deadbug birddog', lat: 'skater latlunge', nordic: 'nordic slidecurl', add: 'copenhagen latlunge', sledp: 'jumpsquat bearcrawl', sledl: 'invrow superman', wall: 'jumpsquat bwsquat', ski: 'mclimber', rowm: 'burpee', bbj: 'burpeebj burpee', sand: 'bwlunge stepbw', balance: 'onelegstand', sit: 'sitstand bwsquat', slam: 'burpee mclimber' }
  };
  const CALI = { 1: { cpush: 'pushup inclpush', cpush2: 'inclpush closepush', cdip: 'closepush', cpull: 'negpull invrow', cpull2: 'invrow', cpike: 'pike', cleg: 'bwsquat stepbw', cleg2: 'stepbw bwlunge', cham: 'glutebridge slidecurl', ccore: 'hollow plank deadbug', cskill: 'frog' }, 2: { cpush: 'pushup decpush', cpush2: 'decpush closepush', cdip: 'dips closepush', cpull: 'pullup chinup', cpull2: 'invrow chinup', cpike: 'pike hswall', cleg: 'pistolbox bwlunge', cleg2: 'bwlunge jumpsquat', cham: 'slidecurl nordic', ccore: 'legraise hollow', cskill: 'hswall frog' }, 3: { cpush: 'archer decpush', cpush2: 'decpush closepush', cdip: 'dips', cpull: 'archerpull pullup', cpull2: 'chinup tuckfl', cpike: 'hspu hswall', cleg: 'pistol pistolbox', cleg2: 'jumpsquat bwlunge', cham: 'nordic slidecurl', ccore: 'lsit legraise', cskill: 'tuckfl hswall muscleup' } };
  const EASY = new Set(w('legpress goblet dbrdl chestpress dbbench incdb machpress cablerow machrow latpull pecdeck legcurl plank deadbug glutebridge invrow superman pushup bwsquat')), HARD = new Set(w('pullup chinup decpush deadlift frontsquat dips skull boxjump nordic copenhagen jumpsquat burpeebj sandbaglunge archer archerpull muscleup hspu hswall pistol pistolbox lsit tuckfl'));
  const AVOID = { schulter: ['Schulter', w('bench incbench ohp dips skull overheadtri pike dbpress machpress decpush pullup chinup negpull archer archerpull muscleup hspu hswall frog slam wallball skierg burpee burpeebj bearcrawl mclimber tuckfl')], knie: ['Knie', w('squat hack frontsquat bss lunge legext bwlunge bwsquat goblet boxjump broadjump jumpsquat skater stepup stepbw latlunge burpee burpeebj sledpush wallball sandbaglunge pistol pistolbox sitstand nordic copenhagen')], ruecken: ['Unterer Rücken', w('deadlift row squat frontsquat tbar rdl dbrdl superman legraise ohp kbswing slam slrdl farmer sledpull sandbaglunge burpee burpeebj rowerg skierg lsit nordic wallball')] };
  const DAY = {
    fullA: ['Ganzkörper A', 'full', 'squat hpush hrow ham side core tri bi calf'], fullB: ['Ganzkörper B', 'full', 'hinge vpull ipush quad vpush core bi calf tri'], fullC: ['Ganzkörper C', 'full', 'squat2 hrow vpush glute hpush rear core calf bi'],
    upA: ['Oberkörper A', 'up', 'hpush hrow vpush vpull tri bi side rear'], loA: ['Unterkörper A', 'lo', 'squat hinge quad ham calf core glute'], upB: ['Oberkörper B', 'up', 'vpull ipush hrow side chest bi tri rear'], loB: ['Unterkörper B', 'lo', 'hinge squat2 glute ham calf core quad'],
    hybA: ['Oberkörper Aufbau', 'up', 'hpush vpull vpush hrow side bi tri'], hybB: ['Beine Kraft und Sprung', 'lo', 'power squat hinge single ham calf core', 1.4], hybC: ['Oberkörper Volumen', 'up', 'vpull ipush hrow side chest bi tri rear'], hybD: ['Athletik und Rumpf', 'full', 'swing single carry hinge anti core calf', 1.2],
    calA: ['Drücken', 'push', 'cpush cdip cpike cpush2 ccore'], calB: ['Ziehen', 'pull', 'cpull cpull2 cskill ccore rear'], calC: ['Beine und Rumpf', 'legs', 'cleg cham cleg2 calf ccore', 1.2], calD: ['Skills und Ganzkörper', 'full', 'cskill cpull cpush cleg ccore'],
    athA: ['Sprungkraft und Drücken', 'full', 'power squat hpush hrow single anti carry', 1.3], athB: ['Schnellkraft und Ziehen', 'full', 'swing hinge vpull vpush lat anti calf', 1.2], athC: ['Athletik gemischt', 'full', 'power single ipush hrow nordic carry core', 1.2],
    hyxA: ['Schlitten und Kraft', 'full', 'sledp sledl squat hrow carry core', 1.4], hyxB: ['Stationen', 'full', 'ski wall bbj sand rowm carry core', 1.4], hyxC: ['Kraftbasis', 'full', 'hinge hpush vpull sand calf anti wall', 1.3],
    fusA: ['Kraft und Sprünge', 'full', 'power squat nordic hrow add anti', 1.3], fusB: ['Schnelligkeit und Rumpf', 'full', 'lat hinge single vpull add calf core', 1.2], balA: ['Sprungkraft und Schulter', 'full', 'power squat hrow rear nordic anti', 1.3], balB: ['Stabil landen', 'full', 'lat single hpush vpull rear calf anti', 1.2],
    kamA: ['Schnellkraft', 'full', 'slam hinge hpush vpull carry anti', 1.2], kamB: ['Kraftausdauer', 'full', 'swing single vpush hrow core lat', 1.2], runA: ['Laufkraft A', 'full', 'single hinge calf anti hrow glute', .9], runB: ['Laufkraft B', 'full', 'squat ham calf lat hpush anti', .9], berA: ['Bergauf stark', 'full', 'single hinge calf anti hrow carry', 1], berB: ['Bergab stabil', 'full', 'squat lat ham calf anti balance', 1],
    rueA: ['Rücken stark', 'full', 'hrow glute anti hinge rear core', .9], rueB: ['Haltung', 'full', 'vpull rear anti glute squat core', .9], altA: ['Stark im Alltag A', 'full', 'sit hrow hpush balance calf anti', .9], altB: ['Stark im Alltag B', 'full', 'glute vpull vpush balance sit core', .9],
    push: ['Push', 'push', 'hpush ipush vpush side tri chest'], pull: ['Pull', 'pull', 'vpull hrow rear bi core'], legs: ['Beine', 'legs', 'squat hinge squat2 ham calf core']
  };
  const SPLITS = { full: ['Ganzkörper', w('fullA fullB fullC')], ul: ['Ober- und Unterkörper', w('upA loA upB loB')], ppl: ['Push Pull Beine', w('push pull legs')], mix: ['Ober-/Unterkörper plus Push Pull Beine', w('upA loA push pull legs')] };
  const FOCUS = { brust: ['Brust', 'chest hpush ipush', 'full up push'], ruecken: ['Rücken', 'hrow vpull', 'full up pull'], schulter: ['Schultern', 'side vpush rear', 'full up push'], arme: ['Arme', 'bi tri', 'full up push pull'], beine: ['Beine', 'quad ham squat squat2', 'full lo legs'], po: ['Gesäß', 'glute hinge', 'full lo legs'], bauch: ['Bauch', 'core', 'full up lo pull legs'] };
  const RX = { power: [3, 5], swing: [10, 15], single: [8, 12], anti: [10, 15], lat: [6, 10], nordic: [5, 8], add: [8, 12], sledp: [8, 12], sledl: [10, 15], wall: [12, 20], ski: [10, 15], sand: [10, 16], bbj: [8, 12], sit: [8, 12], slam: [8, 12] };
  const LEVEL = { 1: 'Einsteiger', 2: 'Fortgeschritten', 3: 'Erfahren' }, BIG = new Set(w('squat squat2 hinge hpush ipush vpush hrow vpull power single sledp sledl wall sand swing slam nordic sit cpush cdip cpull cpike cleg'));
  const BW = { plank: [30, 60], pullup: [4, 10], chinup: [4, 10], invrow: [6, 15], pike: [6, 12], decpush: [6, 15], pushup: [8, 20], closepush: [6, 15], bwsquat: [15, 25], bwlunge: [10, 20], calfbw: [12, 20], glutebridge: [12, 20], slidecurl: [8, 15], legraise: [8, 15], boxjump: [3, 5], broadjump: [3, 5], jumpsquat: [5, 8], skater: [6, 10], burpee: [8, 12], mclimber: [30, 45], stepbw: [10, 15], latlunge: [8, 12], farmer: [30, 45], bearcrawl: [20, 40], sideplank: [20, 45], birddog: [8, 12], nordic: [4, 8], copenhagen: [15, 30], onelegstand: [20, 45], sitstand: [10, 15], sledpush: [15, 25], sledpull: [15, 25], skierg: [60, 90], rowerg: [60, 90], burpeebj: [8, 12], inclpush: [8, 20], archer: [4, 8], negpull: [3, 6], archerpull: [2, 6], muscleup: [1, 4], hswall: [20, 45], hspu: [3, 8], pistolbox: [5, 10], pistol: [3, 8], hollow: [20, 45], lsit: [10, 25], frog: [10, 25], tuckfl: [8, 20], dips: [5, 12], superman: [10, 15], deadbug: [8, 12], crunch: [12, 20] };
  function reps(id, slot, goal, lvl, first, style) {
    if (BW[id]) return BW[id]; if (RX[slot]) return RX[slot]; if (style === 'bodybuilding' && !BIG.has(slot)) return [12, 20]; if (style === 'alter') return [10, 15]; if (!BIG.has(slot)) return slot === 'side' || slot === 'rear' || slot === 'calf' ? [12, 15] : [10, 15];
    if (goal === 'kraft') return first ? (lvl === 1 ? [5, 8] : [4, 6]) : [6, 10]; return goal === 'muskel' ? (first && lvl > 1 ? [6, 8] : [8, 12]) : [8, 12];
  }
  const autoSplit = o => o.eq !== 'gym' ? (o.days >= 4 ? 'ul' : 'full') : o.days <= 3 ? 'full' : o.days === 4 || o.lvl === 1 ? 'ul' : o.days === 5 ? 'mix' : 'ppl';
  const secs = d => d.ex.reduce((a, e) => a + e.sets * (40 + e.rest), 0);

  // o: goal, days, eq, min, lvl, split, focus[], avoid[], cardio (Einheiten), sport, mob ('' | warm | tag | beides), seed
  function plan(o) {
    o = { goal: 'fit', days: 3, eq: 'gym', min: 60, lvl: 2, split: 'auto', focus: [], avoid: [], cardio: 0, sport: 'Laufen', mob: '', seed: 0, ...o };
    const sty = STYLES[o.style], own = sty?.sess && (o.split === 'auto' || !SPLITS[o.split]) ? w(sty.sess) : null, key = own ? 'ziel' : o.style === 'bodybuilding' && o.split === 'auto' && o.eq === 'gym' && o.lvl > 1 ? ({ 3: 'ppl', 5: 'mix', 6: 'ppl' }[o.days] || autoSplit(o)) : o.split === 'auto' || !SPLITS[o.split] || (o.split === 'ppl' && o.eq !== 'gym') ? autoSplit(o) : o.split, sp = own ? [sty.n, own.slice(0, Math.max(o.days, Math.min(2, own.length)))] : SPLITS[key], ban = new Set(o.avoid.flatMap(a => AVOID[a]?.[1] || [])), pools = { ...POOL[o.eq], ...XTRA[o.eq], ...CALI[o.lvl], ...(o.style === 'kraft' && o.eq === 'gym' && o.lvl > 1 ? { hinge: 'deadlift rdl hipthrust', vpush: 'ohp dbpress machpress', hrow: 'row cablerow dbrow' } : {}) }, used = {}, warm = o.mob === 'warm' || o.mob === 'beides' ? 5 : 0, budget = (o.min - warm) * 60;
    // Die Tage laufen reihum. Bei zwei Tagen Ganzkörper reichen A und B, bei einer Sechserwoche kommt jeder Tag zweimal.
    const n = key === 'full' ? Math.max(o.days, 2) : Math.max(o.days, sp[1].length), keys = Array.from({ length: n }, (_, i) => sp[1][i % sp[1].length]);
    const days = keys.map((k, i) => {
      const [name, type, list, ld] = DAY[k]; let slots = w(list);
      const fs = o.focus.filter(f => FOCUS[f] && w(FOCUS[f][2]).includes(type)), hot = new Set(fs.flatMap(f => w(FOCUS[f][1])));
      for (const f of fs) { const s = w(FOCUS[f][1]).find(s => pools[s] && (slots.indexOf(s) > 2 || !slots.includes(s))); if (s) { slots = slots.filter(x => x !== s); slots.splice(2, 0, s); } }
      const ex = [], have = new Set();
      for (const s of slots) {
        const c = w(pools[s] || '').filter(id => !ban.has(id) && !have.has(id) && !(o.lvl === 1 && HARD.has(id))); if (!c.length) continue;
        const id = c.map((id, j) => [id, (used[id] || 0) * 10 + j + (o.lvl === 1 && !EASY.has(id) ? 5 : 0) + ((o.seed * 7 + i * 3 + j * 5) % 3) * (o.seed ? 1.6 : 0)]).sort((a, b) => a[1] - b[1])[0][0];
        const big = BIG.has(s), first = !ex.length, [lo, hi] = reps(id, s, o.goal, o.lvl, first && big, o.style);
        let rest = big ? { kraft: first ? 180 : 150, muskel: 120, abnehmen: 90, fit: 90 }[o.goal] : o.goal === 'kraft' || o.goal === 'muskel' ? 75 : 60; if (o.min <= 45 && rest > 75) rest -= o.goal === 'kraft' && first ? 0 : 30;
        const e = { id, sets: Math.min(o.min <= 30 ? 3 : 5, (big ? (o.lvl === 3 || (o.lvl === 2 && first) ? 4 : 3) : o.lvl === 1 ? 2 : 3) + (o.style === 'bodybuilding' && !big && o.lvl > 1 && o.min > 45 ? 1 : 0) + (hot.has(s) && o.min > 30 ? 1 : 0)), lo, hi, rest };
        if (ex.length > 2 && secs({ ex: [...ex, e] }) > budget) { if (secs({ ex: [...ex, { ...e, sets: 2 }] }) > budget) continue; e.sets = 2; }
        ex.push(e); have.add(id); used[id] = (used[id] || 0) + 1; if (ex.length >= (o.lvl === 1 ? 6 : 8)) break;
      }
      for (const s of ['anti', 'core', 'glute', 'calf', 'hrow', 'hpush', 'side']) { if (ex.length > 2) break; const id = w(pools[s] || '').find(id => !ban.has(id) && !have.has(id) && !(o.lvl === 1 && HARD.has(id))); if (id) { const [lo, hi] = reps(id, s, o.goal, o.lvl, false, o.style); ex.push({ id, sets: 2, lo, hi, rest: 60 }); have.add(id); } }
      // Bleibt Zeit, bekommen Übungen mit zwei Sätzen einen dritten
      for (const e of ex) if (e.sets < 3) { e.sets++; if (secs({ ex }) > budget) e.sets--; }
      while (secs({ ex }) > budget && ex.some(e => e.sets > 2)) ex.reduce((a, b) => b.sets >= a.sets ? b : a).sets--;
      return { id: 'd' + i, name, ex, ...(ld && { ld }), ...(warm && { warm }) };
    });
    // Gleiche Namen durchnummerieren
    const c = {}, dup = keys.filter((k, i) => keys.indexOf(k) !== i); days.forEach((d, i) => { if (dup.includes(keys[i])) d.name += ` ${c[keys[i]] = (c[keys[i]] || 0) + 1}`; });
    const extra = [], modes = sty?.modes ? sty.modes : o.goal === 'abnehmen' || o.goal === 'fit' ? ['locker', 'intervall', 'locker'] : ['locker', 'locker', 'intervall'], cm = Math.max(20, Math.min(o.lvl === 1 ? 30 : 45, o.min));
    for (let i = 0; i < o.cardio; i++) { const sport = sty?.sports?.[i % sty.sports.length] || o.sport, m = modes[i % modes.length], mode = m === 'lang' || m === 'stationen' || (m === 'sprint' && o.lvl > 1) ? m : sport === 'Laufen' && o.lvl === 1 && !sty?.cap ? 'gehlauf' : ['intervall', 'tempo', 'sprint'].includes(m) && o.lvl === 1 ? 'locker' : m; extra.push({ id: 'c' + i, kind: 'cardio', name: title(sport, mode), sport, mode, min: mode === 'lang' ? { 1: 40, 2: 60, 3: 80 }[o.lvl] : mode === 'intervall' || mode === 'sprint' ? Math.min(30, cm) : cm, lvl: o.lvl, ex: [], ...(mode === 'lang' && { cap: Math.min(sty?.cap || 90, o.lvl === 1 ? 165 : 999), ld: 1.6 }) }); }
    if (o.mob === 'tag' || o.mob === 'beides') extra.push({ id: 'm0', kind: 'mob', name: 'Mobility', routine: 'ganz', min: 15, ex: [] });
    // Cardio und Mobility gleichmäßig zwischen die Krafttage legen
    const all = []; let x = 0; days.forEach((d, i) => { all.push(d); while (x < extra.length && (x + 1) * days.length <= (i + 1) * extra.length) all.push(extra[x++]); }); all.push(...extra.slice(x));
    return { id: 'p' + Date.now().toString(36), name: own ? sty.n : `${sp[0]} ${o.days}×`, style: o.style || null, split: key, lvl: o.lvl, week: Math.min(7, o.days + extra.length), auto: 1, days: all };
  }
  // Sätze pro Muskel und Woche, die ein Plan bringt. Nebenmuskeln zählen halb.
  function weekSets(p, perWeek, byId) { const out = {}, st = p.days.filter(d => !d.kind); for (const d of st) for (const e of d.ex) { const x = byId(e.id); if (!x) continue; const n = e.sets * perWeek / st.length; out[x.m] = (out[x.m] || 0) + n; for (const s of x.sec || []) out[s] = (out[s] || 0) + n / 2; } return out; }

  /* Ausdauer: Blöcke mit Sekunden und Anstrengung 1 (ruhig) bis 3 (hart) */
  const CMODE = {
    locker: ['Locker', 'locker', 'Ruhiges Tempo, bei dem du dich noch unterhalten kannst.'],
    intervall: ['Intervalle', 'Intervalle', 'Kurze zügige Abschnitte mit ruhigen Pausen.'],
    tempo: ['Tempo', 'Tempo', 'Ein längerer zügiger Abschnitt, du sprichst nur noch kurze Sätze.'],
    gehlauf: ['Gehen und Laufen', 'Gehen und Laufen', 'Der sanfte Einstieg ins Laufen, im Wechsel mit Gehpausen.'],
    lang: ['Lange Einheit', 'lang', 'Ruhig und lang. Sie wächst Woche für Woche ein Stück, jede vierte ist kürzer.'],
    sprint: ['Sprints', 'Sprints', 'Kurz und fast maximal, mit langen Gehpausen. Gründlich aufwärmen.'],
    stationen: ['Laufen und Stationen', 'mit Stationen', 'Laufabschnitte im Wechsel mit Kraftstationen, wie im Wettkampf.'],
    eigen: ['Eigene Intervalle', 'Intervalle', 'Runden, Belastung und Pause legst du fest.']
  };
  // Lange Einheit: etwa 8 % mehr je Woche, jede vierte kürzer, vor dem Wettkampf deutlich weniger
  const ctx = { left: () => null };
  function longMin(d, done) { const left = d.left ?? ctx.left(), cap = d.cap || 90; let m = Math.min(cap, (d.min || 60) * 1.08 ** done); if (done % 4 === 3) m *= .75; if (left != null) m = left <= 0 ? Math.min(m, 30) : left === 1 ? Math.min(m * .5, 60) : left === 2 ? m * .7 : m; return Math.max(20, Math.round(m / 5) * 5); }
  // Nach je zwei geschafften Einheiten kommt etwas dazu, gedeckelt
  function cardio(d, done = 0) {
    const up = Math.floor(done / 2), min = Math.max(5, d.min || 30), B = (n, s, lv, cue = '') => ({ n, s: Math.round(s), lv, cue });
    if (d.mode === 'locker') return [B('Locker', (min + Math.min(10, up * 2)) * 60, 1, 'Atme ruhig. Wenn du nicht mehr reden kannst, werde langsamer.')];
    if (d.mode === 'lang') return [B('Lang und locker', longMin(d, done) * 60, 1, 'Du kannst dich die ganze Zeit unterhalten. Ab etwa 75 Minuten trink und iss unterwegs.')];
    if (d.mode === 'sprint') { const n = Math.max(6, Math.min(12, Math.round((min - 15) / 1.5))) , out = [B('Aufwärmen', 480, 1, 'Locker laufen, dann drei Steigerungen.')]; for (let i = 0; i < n; i++) { out.push(B('Sprint', 12, 3, `Sprint ${i + 1} von ${n}`)); out.push(B('Gehen', 78, 1, 'Ganz erholen, dann der nächste.')); } out.push(B('Ausklingen', 240, 1, 'Locker auslaufen.')); return out; }
    if (d.mode === 'stationen') { const st = ['Kniebeugen mit Wurf oder ohne', 'Burpee-Weitsprünge', 'Ausfallschritte', 'Tragen oder Bärengang', 'Rudern oder Bergsteiger', 'Liegestütze'], n = Math.max(3, Math.min(8, Math.floor((min - 9) / 6))), out = [B('Aufwärmen', 300, 1, 'Locker laufen.')]; for (let i = 0; i < n; i++) { out.push(B(d.sport, 240, 2, `Runde ${i + 1} von ${n}, dein Wettkampftempo`)); out.push(B(st[i % st.length], 90, 3, `Station ${i + 1} von ${n}, gleichmäßig arbeiten`)); } out.push(B('Ausklingen', 240, 1, 'Lass den Puls langsam sinken.')); return out; }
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
  const title = (sport, mode) => mode === 'gehlauf' ? 'Gehen und Laufen' : mode === 'lang' ? ({ Laufen: 'Langer Lauf', Radfahren: 'Lange Ausfahrt', Gehen: 'Lange Wanderung' }[sport] || `${sport} lang`) : `${sport} ${CMODE[mode][1]}`;
  const blocks = (d, done) => d.kind === 'mob' ? mobility(d.routine, d.min) : cardio(d, done), length = b => b.reduce((a, x) => a + x.s, 0);
  const warmFor = d => /unterk|bein|sprung|lauf|berg|schlitten/i.test(d.name) ? 'warmlo' : /oberk|push|pull/i.test(d.name) ? 'warmup' : 'warm';
  // Gleichwertige Übungen aus demselben Bewegungsmuster
  function alts(id, eq, lvl, avoid, used) { const ban = new Set((avoid || []).flatMap(a => AVOID[a]?.[1] || [])), P = { ...POOL[eq], ...XTRA[eq] }, big = Object.keys(P).sort((a, b) => BIG.has(b) - BIG.has(a)); for (const s of big) { const l = w(P[s]); if (!l.includes(id)) continue; const x = l.find(y => y !== id && !used.has(y) && !ban.has(y) && !(lvl === 1 && HARD.has(y))); if (x) return x; } return null; }
  // Beste Verteilung auf die Wochentage: Muskeln und harte Einheiten bekommen Abstand, Langes liegt am Wochenende
  function arrange(days, wd, muscleOf) {
    const n = days.length; if (n !== wd.length || n < 2 || n > 7) return null; const M = days.map(d => { const m = {}; for (const e of d.ex || []) { const x = muscleOf(e.id); if (!x) continue; m[x.m] = (m[x.m] || 0) + e.sets; for (const s of x.sec || []) m[s] = (m[s] || 0) + e.sets * .3; } return m; });
    const legs = M.map(m => (m.quad || 0) + (m.hams || 0) + (m.glutes || 0)), run = days.map(d => d.kind === 'cardio' && !['Schwimmen', 'Rudern'].includes(d.sport)), hard = days.map(d => d.kind === 'cardio' && ['lang', 'tempo', 'sprint', 'intervall', 'stationen'].includes(d.mode));
    const pair = (a, b, gap) => { let c = 0; for (const m in M[a]) if (M[b][m]) c += Math.min(M[a][m], M[b][m]); if (run[b] && hard[b]) c += Math.min(14, legs[a]) * 1.2; if (run[a] && hard[a]) c += Math.min(14, legs[b]) * .9; if (hard[a] && hard[b]) c += 16; return gap === 1 ? c : gap === 2 ? c * .3 : 0; };
    const C = [1, 2].map(g => days.map((_, a) => days.map((_, b) => a === b ? 0 : pair(a, b, g)))); let best = null, bc = 1e9; const cur = [], used = Array(n).fill(false);
    const gapAt = (i, j) => { const g = (wd[j] - wd[i] + 7) % 7; return g === 1 || g === 2 ? g : 0; };
    (function go(i, c) { if (c >= bc) return; if (i === n) { let x = c; for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) { const g = gapAt(a, b); if (g) x += C[g - 1][cur[a]][cur[b]]; } if (x < bc - 1e-9) { bc = x; best = [...cur]; } return; }
      for (let k = 0; k < n; k++) { if (used[k]) continue; let x = c + Math.abs(k - i) * .05; if (days[k].mode === 'lang') x += wd[i] === 6 ? 0 : wd[i] === 5 ? 1 : 12; for (let a = 0; a < i; a++) { const g = gapAt(a, i); if (g) x += C[g - 1][cur[a]][k]; } used[k] = true; cur.push(k); go(i + 1, x); cur.pop(); used[k] = false; } })(0, 0);
    const cal = Array(7).fill(null); wd.forEach((d, i) => cal[d] = days[best[i]].id); return cal;
  }
  return { ctx, alts, arrange, longMin, plan, weekSets, secs, blocks, length, mobility, cardio, warmFor, title, BW, SPLITS, FOCUS, AVOID, LEVEL, CMODE, ROUT, MOVE };
})();
