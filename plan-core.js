// Ernährungsplan rechnen: Zutaten mit Allergenen, Ersatz, Regeln je Krankheit, Wochenplan, Einkaufsliste. Keine Oberfläche, in Node testbar.
const Meal = (() => {
  /* id | Merkmale | Abteilung | Ballaststoffe, gesättigte Fette, Salz je 100 g (BLS 4.0 oder Packungsangabe)
     g Gluten, mi Milch, la Laktose, ei Ei, en Erdnuss, nu Nüsse, so Soja, fi Fisch, kr Krebstiere, se Sesam, sf Senf, fl Fleisch, sw Schwein, ho Honig, lab Lab,
     zu zugesetzter Zucker, ra schnelle Kohlenhydrate, pu sehr purinreich, v Gemüse oder Obst */
  const ING = Object.fromEntries(`haehnchen|fl|f|0,.4,.13
pute|fl|f|0,.4,.12
rinderhack|fl|f|0,4.2,.15
rindersteak|fl|f|0,1.5,.14
schwein|fl sw|f|0,.7,.14
putenaufschnitt|fl|k|0,.5,2
lachs|fi|f|0,2.4,.1
raeuchertofu|so|k|1.5,1.5,1.2
tempeh|so|k|6,1.5,.03
mozzarella|mi la|k|0,13,.5
frischkaese|mi la|k|0,6,.8
harzer|mi|k|0,.3,3.4
mischbrot|g|b|5.5,.2,1.2
bulgur|g|v|8.5,.3,.02
gnocchi|g ra|k|1.8,.2,1.1
kakao||v|30,13,.05
datteln|ra v|v|8,.1,0
mango|v|o|1.7,.1,0
ananas|v|o|1.4,0,0
orange|v|o|2.2,0,0
trauben|v|o|1.5,.1,0
heidelbeeren|v|o|4.5,0,0
rotkohl|v|o|2.5,0,.03
weisskohl|v|o|3,0,.03
rucola|v|o|1.6,.1,.07
thunfisch|fi|v|0,.2,.9
kabeljau|fi|f|0,.1,.2
forelle|fi pu|f|0,1.5,.11
garnelen|kr pu|f|0,.4,.6
ei|ei|k|0,2.8,.36
tofu|so|k|1.3,1.1,.03
edamame|so|t|4.5,.8,.02
whey|mi la|v|0,2.5,.5
erbsenprot||v|2,1,1.5
magerquark|mi la|k|0,.1,.09
skyr|mi la|k|0,.1,.1
huettenkaese|mi la|k|0,2.6,.7
joghurt|mi la|k|0,2.3,.1
griech2|mi la|k|0,1.3,.1
milch|mi la|k|0,1,.1
feta|mi la|k|0,15.5,2.4
parmesan|mi lab|k|0,18,1.7
butter|mi la|k|0,53,.03
lfmilch|mi|k|0,1,.1
lfquark|mi|k|0,.1,.09
lfskyr|mi|k|0,.2,.1
lfjoghurt|mi|k|0,2.3,.1
lffeta|mi|k|0,16,2.4
lfhuette|mi|k|0,2.6,.7
sojadrink|so|k|1,.3,.08
sojajoghurt|so|k|1,.4,.09
sojaquark|so|k|1,.5,.1
haferdrink|g|k|.6,.15,.1
reisdrink||k|0,.2,.1
margarine|so|k|0,20,.3
hafer|g|v|10,1.3,.01
gfhafer||v|10,1.3,.01
hirse||v|3.3,.6,0
polenta||v|5,.4,0
buchweizenmehl||v|5.5,.4,0
quinoa||v|7,.7,.01
couscous|g ra|v|4,.3,.02
vkcouscous|g|v|8,.4,.02
reis|ra|v|1.5,.2,.01
basmativk||v|4,.5,.01
nudeln|g ra|v|3.4,.3,.01
vknudeln|g|v|9,.4,.01
gfnudeln||v|5,.4,.01
reisnudeln|ra|v|1.6,.1,.2
reiswaffel|ra|v|3.6,.4,.01
vkbrot|g|b|8.5,.3,1.1
gfbrot||b|5.3,.7,.9
tortilla|g ra|b|2.5,2.5,1.4
maistortilla|ra|b|5,.4,.7
linsen||v|17,.3,.02
linsenrot||v|11,.3,.02
kichererbsen||v|6,.3,.5
kidney||v|7,.1,.5
schwarzebohnen||v|7,.1,.5
weissebohnen||v|6.5,.1,.5
hummus|se|k|5.5,2.8,1
mais|v|v|3.3,.3,.4
tomatendose|v|v|1.1,0,.15
passata|v|v|1.6,0,.25
tomatenmark|v|v|4.5,.1,.5
erbsen|v|t|5.3,.1,.01
beeren|v|t|4.5,0,0
brokkoli|v|o|3,.1,.05
spinat|v|t|2,0,.13
paprika|v|o|2.2,0,0
tomate|v|o|1.3,0,.01
gurke|v|o|.7,0,.01
moehre|v|o|2.9,0,.06
zucchini|v|o|1.1,0,0
zwiebel|v|o|1.5,0,.02
salat|v|o|1.4,0,.05
champignons|v|o|1.9,0,.03
blumenkohl|v|o|2.9,0,.03
bohnengruen|v|o|2.5,0,.01
kuerbis|v|o|2,0,.01
lauch|v|o|2.2,0,.01
aubergine|v|o|2.4,0,.01
fenchel|v|o|3.5,0,.2
rotebete|v|o|2.5,0,.14
kartoffeln||o|1.6,0,.01
suesskartoffel||o|3,0,.1
avocado|v|o|5,2.6,.01
banane|v|o|2,.1,0
apfel|v|o|2.2,.1,0
birne|v|o|2.9,0,0
kiwi|v|o|3,0,.01
ingwer||o|1.9,.2,.03
zitrone||o|1.3,.1,.01
petersilie||o|4.2,0,.1
walnuesse|nu|v|5,6.8,0
mandeln|nu|v|11,4.2,0
cashews|nu|v|4,8.5,.03
erdnussmus|en|v|8,8,.02
sonnenmus||v|7,5.5,.02
tahin|se|v|8,8,.05
sonnenkerne||v|6.5,5,0
kuerbiskerne||v|8,8.5,.02
leinsamen||v|22,3.6,.1
chia||v|34,3.4,0
olivenoel||v|0,14,0
rapsoel||v|0,7,0
leinoel||v|0,9.5,0
kokosmilch||v|1,16.5,.05
honig|ho zu|v|0,0,0
ahornsirup|zu|v|0,0,0
hefeflocken||v|22,.7,.3
senf|sf|v|4,.3,2.8
sojasauce|so g|v|0,0,14
tamari|so|v|0,0,14
kokosaminos||v|0,0,7`.split('\n').map(l => { const [id, fl, cat, n] = l.split('|'), [fib, sat, salt] = n.split(',').map(Number); return [id, { fl: new Set(fl.split(' ').filter(Boolean)), cat, fib, sat, salt }]; }));

  // Ersatz, der erste verträgliche gewinnt. Leer heißt: weglassen.
  const SWAP = { mischbrot: 'gfbrot', bulgur: 'hirse quinoa', gnocchi: 'kartoffeln', raeuchertofu: 'kichererbsen', tempeh: 'kichererbsen', mozzarella: 'lffeta', frischkaese: 'lfquark sojaquark', datteln: 'banane', trauben: 'beeren', hafer: 'gfhafer', vkbrot: 'gfbrot', nudeln: 'vknudeln gfnudeln', vknudeln: 'gfnudeln', couscous: 'vkcouscous hirse', tortilla: 'maistortilla', sojasauce: 'tamari kokosaminos', reis: 'basmativk',
    milch: 'lfmilch sojadrink haferdrink reisdrink', sojadrink: 'haferdrink reisdrink', magerquark: 'lfquark sojaquark', skyr: 'lfskyr sojaquark', joghurt: 'lfjoghurt sojajoghurt', griech2: 'lfjoghurt sojajoghurt', sojajoghurt: 'joghurt lfjoghurt', huettenkaese: 'lfhuette', feta: 'lffeta', parmesan: 'hefeflocken', butter: 'margarine rapsoel', whey: 'erbsenprot',
    honig: 'ahornsirup -', ahornsirup: '-', senf: '-', zitrone: '-', petersilie: '-', walnuesse: 'mandeln sonnenkerne', mandeln: 'walnuesse sonnenkerne', cashews: 'kuerbiskerne', erdnussmus: 'tahin sonnenmus', sonnenkerne: 'kuerbiskerne', kuerbiskerne: 'sonnenkerne', kidney: 'schwarzebohnen', schwarzebohnen: 'kidney', birne: 'apfel', apfel: 'birne' };

  const DIET = { alles: ['Alles', ''], ohneschwein: ['Ohne Schweinefleisch', 'sw'], pesc: ['Fisch, aber kein Fleisch', 'fl'], vegetarisch: ['Vegetarisch', 'fl fi kr lab'], vegan: ['Vegan', 'fl fi kr mi ei ho lab'] };
  const ALLERGY = { g: ['Gluten', 'Gluten oder Weizen'], la: ['Laktose'], mi: ['Milcheiweiß'], ei: ['Ei'], en: ['Erdnuss'], nu: ['Nüsse', 'Mandeln, Walnüsse, Cashews und andere'], so: ['Soja'], fi: ['Fisch'], kr: ['Krebstiere'], se: ['Sesam'], sf: ['Senf'] };
  const FLAGN = { fl: 'Fleisch', sw: 'Schweinefleisch', fi: 'Fisch', kr: 'Krebstiere', ho: 'Honig', lab: 'Käse mit Lab', zu: 'zugesetzten Zucker', ra: 'schnelle Kohlenhydrate', pu: 'viele Purine', ...Object.fromEntries(Object.entries(ALLERGY).map(([k, v]) => [k, v[0]])) };

  // Krankheiten, die der Plan berücksichtigen kann. Regeln aus Empfehlungen der Fachgesellschaften.
  const COND = {
    dm2: { n: 'Typ-2-Diabetes', ban: 'zu ra', rules: ['Vollkorn statt weißem Reis und hellen Nudeln', 'Kohlenhydrate vor allem zu den Hauptmahlzeiten, Snacks mit höchstens 20 g', 'Kein zugesetzter Zucker, viel Gemüse und Ballaststoffe'], src: ['Deutsche Diabetes Gesellschaft, Empfehlungen zur Ernährung bei Typ-2-Diabetes', 'https://www.ddg.info/fileadmin/user_upload/05_Behandlung/01_Leitlinien/Patientenleitlinien/260430_Patienten_Empfehlungen_Ernaehrung_Typ_2_Diabetes_final.pdf'] },
    hbd: { n: 'Bluthochdruck', ban: '', rules: ['Höchstens 6 g Salz am Tag, eine Prise (0,5 g) je gekochter Portion ist eingerechnet', 'Viel Gemüse, Obst, Vollkorn, Hülsenfrüchte und Nüsse wie bei der DASH-Ernährung', 'Ziel: 30 g Ballaststoffe am Tag'], src: ['Deutsche Hochdruckliga, Tipps für blutdruckgesunde Ernährung', 'https://www.hochdruckliga.de/fileadmin/downloads/patienten/DHL-XXXXX-25-Ernaehrung-Karte-Web.pdf'] },
    ldl: { n: 'Hohes Cholesterin', ban: '', rules: ['Weniger als 10 % der Kalorien aus gesättigten Fetten', 'Mindestens 30 g Ballaststoffe am Tag, gern aus Hafer und Hülsenfrüchten', 'Pflanzliche Öle, Nüsse und Fisch statt fettem Fleisch'], src: ['Lipid-Liga, Cholesterin-Ratgeber', 'https://www.lipid-liga.de/images/PDF/Cholesterin-Ratgeber.pdf'] },
    gicht: { n: 'Gicht', ban: 'pu zu', rules: ['Überwiegend pflanzlich, Fleisch oder Fisch höchstens dreimal in der Woche und nie zweimal am Tag', 'Keine Innereien, Krustentiere oder besonders purinreichen Fische', 'Kein Alkohol und keine mit Fruchtzucker gesüßten Produkte im Plan'], src: ['S3-Leitlinie Gicht (2024), Zusammenfassung bei PTAheute', 'https://www.ptaheute.de/aktuelles/2018/10/30/aktiv-gegen-gicht-weshalb-sollte-die-ernaehrung-purinarm-sein'] },
    leber: { n: 'Fettleber', ban: 'zu', rules: ['Mediterran und pflanzenbetont mit Gemüse, Hülsenfrüchten, Vollkorn und Olivenöl', 'Kein zugesetzter Zucker, keine gesüßten Getränke', 'Wenig gesättigte Fette, 30 g Ballaststoffe am Tag'], src: ['Pharmazeutische Zeitung, Ernährung bei Fettleber', 'https://www.pharmazeutische-zeitung.de/das-fett-aus-der-leber-bekommen-166660/seite/2/'] }
  };
  // Hier gehört der Plan in die Praxis. lowP und noCut ändern nur die Tagesziele.
  const CARE = {
    insulin: { n: 'Typ-1-Diabetes, Insulin oder Tabletten, die zu Unterzuckerung führen können', t: 'Ändert sich dein Essen, muss oft auch die Dosis angepasst werden, sonst droht eine Unterzuckerung.', noCut: 1 },
    niere: { n: 'Nierenerkrankung', t: 'Wie viel Eiweiß, Kalium und Phosphat gut für dich ist, hängt von deinen Laborwerten ab.', noCut: 1, lowP: 1 },
    schwanger: { n: 'Schwanger oder stillend', t: 'Du brauchst eigene Mengen und musst einige Lebensmittel wegen Listerien und Toxoplasmose meiden.', noCut: 1 },
    darm: { n: 'Darmerkrankung, Reizdarm oder Magen-OP', t: 'Was du verträgst, ist sehr persönlich und ändert sich mit dem Verlauf.', noCut: 1 },
    andere: { n: 'Krebs, Herzschwäche oder eine andere Krankheit, bei der Essen eine Rolle spielt', t: 'Das gilt auch, wenn du Blutverdünner wie Marcumar nimmst.', noCut: 1 },
    ess: { n: 'Essstörung, auch früher', t: '' }
  };

  const words = s => (s || '').split(' ').filter(Boolean);
  // Alles, was nicht auf den Teller soll: Merkmale und einzelne Zutaten (#id)
  function ban(o = {}) {
    const b = new Set(words(DIET[o.diet]?.[1])); for (const a of o.al || []) if (ALLERGY[a]) { b.add(a); if (a === 'mi') b.add('la'); }
    for (const c of o.co || []) words(COND[c]?.ban).forEach(x => b.add(x)); for (const i of o.no || []) b.add(/^!/.test(i) ? i.slice(1) : '#' + i); if (o.also) for (const x of ban(o.also)) b.add(x); return b;
  }
  const bad = (id, b) => { const x = ING[id]; if (b.has('#' + id)) return ['#' + id]; return x ? [...x.fl].filter(f => b.has(f)) : []; };
  // Rezept an die Angaben anpassen. ok: false heißt, dass sich etwas nicht ersetzen lässt.
  function adapt(r, b) {
    if (!b.size) return { ...r, ok: true, swaps: [], hits: [], unk: false };
    const swaps = [], hits = new Set(); let unk = false;
    const ing = r.ing.map(i => {
      if (!Array.isArray(i) || !ING[i[0]]) { unk = true; return i; } const h = bad(i[0], b); if (!h.length) return i;
      const to = words(SWAP[i[0]]).find(t => t === '-' || !bad(t, b).length); if (!to) { h.forEach(x => hits.add(x)); return i; }
      swaps.push([i[0], to === '-' ? '' : to]); return to === '-' ? null : [to, i[1]];
    }).filter(Boolean);
    return { ...r, ing, ok: !hits.size, swaps, hits: [...hits], unk };
  }
  const salted = r => (r.steps || []).some(s => /\b(Salz|salzen|Salzwasser)\b/.test(s));
  function nutri(r, foodBy) {
    const t = { k: 0, p: 0, c: 0, f: 0, fib: 0, sat: 0, salt: salted(r) ? .5 * (r.serv || 1) : 0, veg: 0, meat: 0, egg: 0 };
    for (const i of r.ing) {
      if (!Array.isArray(i)) { t.k += i.k || 0; t.p += i.p || 0; t.c += i.c || 0; t.f += i.f || 0; continue; }
      const f = foodBy(i[0]), x = ING[i[0]], g = i[1] / 100; if (f) { t.k += f.k * g; t.p += f.p * g; t.c += f.c * g; t.f += f.f * g; }
      if (x) { t.fib += x.fib * g; t.sat += x.sat * g; t.salt += x.salt * g; if (x.fl.has('v')) t.veg += i[1]; if (i[0] === 'ei') t.egg += i[1]; if (x.fl.has('fl') || x.fl.has('fi') || x.fl.has('kr')) t.meat += i[1]; }
    }
    for (const k in t) t[k] /= r.serv || 1; return t;
  }
  const slots = r => { const t = r.tags || [], s = []; if (t.includes('Frühstück')) s.push(0); if (t.includes('Mittag')) s.push(1); if (t.includes('Abend')) s.push(2); if (t.includes('Snack')) s.push(3); return s.length ? s : [1, 2]; };
  function pool(o, recipes, foodBy) {
    const b = ban(o), max = o.min || 999;
    return recipes.filter(r => !(o.hate || []).includes(r.id)).map(r => adapt(r, b)).filter(r => r.ok && !(r.unk && b.size) && (r.min <= max || (max < 999 && r.tags?.includes('Meal Prep') && r.min <= max + 15))).map(r => ({ r, id: r.id, n: nutri(r, foodBy), s: slots(r), prep: r.tags?.includes('Meal Prep'), like: (o.fav || []).includes(r.id) || (o.yes || []).concat(o.want || []).some(y => r.ing.some(i => i[0] === y)) })).filter(x => x.n.k > 40);
  }

  const ADD = (a, n, q) => { for (const k in n) a[k] = (a[k] || 0) + n[k] * q; return a; };
  function limits(o, T) {
    const c = new Set(o.co || []), fine = c.has('hbd') || c.has('ldl') || c.has('leber') || c.has('dm2');
    return { fib: fine ? 32 : 30, salt: c.has('hbd') ? 5.6 : 7, saltW: c.has('hbd') ? 60 : 3, satW: c.has('ldl') || c.has('leber') ? 14 : 1.5, sat: T.split && T.f * 9 > T.kcal * .4 && !fine ? .14 : .095, meatWeek: c.has('gicht') ? 3 : 7, hard: c.has('gicht'), carbSnack: c.has('dm2') ? 20 : 999, carb: c.has('dm2') ? .45 : 9, carbMeal: c.has('dm2') ? Math.max(60, T.kcal * .45 / 4 * .34) : 999, T };
  }
  const SPLIT = { 3: [.28, .38, .34, 0], 4: [.25, .33, .3, .12] }, STEP = .25, rq = v => Math.round(v / STEP) * STEP;
  function cost(items, L, ctx) {
    const s = {}; let c = 0; for (const { x, q } of items) ADD(s, x.n, q); const T = L.T;
    c += Math.abs(s.k - T.kcal) / T.kcal * 130 + Math.max(0, Math.abs(s.k - T.kcal) / T.kcal - .06) * 600; c += Math.max(0, T.p - s.p) / T.p * 110; c += Math.max(0, .92 - s.p / T.p) * 700; if (T.split) for (const m of ['p', 'c', 'f']) c += Math.abs(s[m] - T[m]) * (m === 'f' ? 9 : 4) / T.kcal * 240; c += Math.max(0, L.fib - s.fib) * .9 + Math.max(0, s.fib - Math.max(42, T.kcal * .018)) * 1.2; c += Math.max(0, s.salt - L.salt) * L.saltW;
    c += Math.max(0, s.sat * 9 / s.k - L.sat) * 100 * L.satW; c += Math.max(0, 500 - s.veg) / 40; c += Math.max(0, s.egg - 135) / 4; c += Math.max(0, s.c * 4 / s.k - L.carb) * 250;
    // Auch ohne eigene Verteilung nah an Kohlenhydraten und Fett bleiben. Bei Diabetes gelten die Regeln oben
    if (!T.split && L.carb > 1) c += (Math.abs(s.c - T.c) * 4 + Math.max(0, s.f - T.f) * 9) / T.kcal * 170;
    // Rund ums Training: dort liegen die meisten Kohlenhydrate, davor wenig Fett, danach genug Eiweiß
    if (T.peri) { const at = l => items.filter(i => l.includes(i.slot)), g = (l, m) => at(l).reduce((a, i) => a + i.x.n[m] * i.q, 0), per = T.peri; c += Math.max(0, per.want - g(per.around, 'c') / (s.c || 1)) * 200; if (per.pre != null) c += Math.max(0, g([per.pre], 'f') - (per.pre === 3 ? 10 : 25)) * .5; if (per.post != null) c += Math.max(0, 30 - g([per.post], 'p')) * .6; }
    const meats = items.filter(i => i.x.n.meat).length; if (meats) c += ctx.meat >= L.meatWeek ? 500 : ctx.meat >= 4 ? 7 : 0; if (meats > 1) c += L.hard ? 500 : 3; if (s.egg) c += ctx.egg * 3;
    for (const { x, q, slot } of items) {
      const u = ctx.used[x.id] || [], last = u.at(-1), left = slot === 1 && x.prep && last?.d === ctx.d - 1 && last.slot === 2 && u.length === 1;
      c += left ? -3 : u.length * (slot === 3 ? 3 : 7) * (ctx.eco ? .55 : 1) + (last && ctx.d - last.d < 2 ? (ctx.eco ? 4 : 9) : 0); if (x.like) c -= 3; const fam = x.r.fam; if (fam) { c += 1.2 + (ctx.fam?.[fam] || 0) * (ctx.eco ? 2 : slot === 3 || slot === 0 ? 3 : 5); } if (!x.s.includes(slot)) c += 4; if (q > 2) c += 5; if (slot === 0) c += Math.max(0, (x.r.min || 0) - 15) * .15; if (q < .75 && slot !== 3) c += 4;
      if (slot === 3 && x.n.c * q > L.carbSnack) c += 400; if (slot !== 3) c += Math.max(0, x.n.c * q - L.carbMeal) * .8;
    }
    const ids = items.map(i => i.x.id); if (new Set(ids).size < ids.length) c += 60; return c;
  }
  // Portionen so ändern, dass der Tag zum Kalorienziel passt
  function tune(items, T) {
    for (let g = 0; g < 24; g++) { const df = T.kcal - items.reduce((a, i) => a + i.x.n.k * i.q, 0); if (Math.abs(df) < T.kcal * .035) break; const i = items.filter(i => df > 0 ? i.q < (i.slot === 3 ? 1.5 : 3) : i.q > .5).sort((a, b) => Math.abs(Math.abs(df) - a.x.n.k * STEP) - Math.abs(Math.abs(df) - b.x.n.k * STEP) || a.q - b.q)[0]; if (!i || Math.abs(Math.abs(df) - i.x.n.k * STEP) >= Math.abs(df)) break; i.q += df > 0 ? STEP : -STEP; }
    return items;
  }
  // Gleiche Gerichte, neue Mengen, zum Beispiel nach einem geänderten Kalorienziel
  function rescale(days, Ts, { recBy, foodBy }) {
    return days.map((d, di) => { const T = Array.isArray(Ts) ? Ts[di] : Ts; const it = d.flatMap((l, slot) => l.map(i => { const r = i.r && recBy(i.r); return { i, slot, q: i.q, x: r ? { n: nutri(r, foodBy) } : null }; })), rec = it.filter(x => x.x), fix = it.filter(x => !x.x).reduce((a, x) => a + (itemSum(x.i, recBy, foodBy)?.k || 0), 0), goal = { kcal: Math.max(0, T.kcal - fix) }, k = rec.reduce((a, x) => a + x.x.n.k * x.q, 0); if (rec.length && k) { rec.forEach(x => x.q = Math.max(.5, Math.min(x.slot === 3 ? 1.5 : 3, rq(x.q * goal.kcal / k)))); tune(rec, goal); } return [0, 1, 2, 3].map(s => it.filter(x => x.slot === s).map(x => x.x ? { ...x.i, q: x.q } : x.i)); });
  }
  // Ganze Woche nachbessern: angebrochene Packungen aufbrauchen, im Sparmodus auch auf den Preis achten
  // pk(id) liefert Packung g, Preis k je kg und w: wie schnell der Rest verdirbt (0 hält lange, 1 wenige Tage)
  function need(all, pers) { const g = {}; for (const day of all) for (const i of day) for (const y of i.x.r.ing) if (Array.isArray(y)) g[y[0]] = (g[y[0]] || 0) + y[1] * i.q * pers / (i.x.r.serv || 1); return g; }
  function rests(g, pk) { let eur = 0, lost = 0, pts = 0, stock = 0, kinds = 0; const l = []; for (const id in g) { const p = pk(id); if (!p) continue; const n = p.g ? Math.max(1, Math.ceil(g[id] / p.g - .05)) : 0, rest = p.g ? Math.max(0, n * p.g - g[id]) : 0, sp = p.w * rest * p.k / 1000; kinds++; if (p.w < .3) stock += rest * p.k / 1000; eur += (g[id] + (p.w >= .3 ? rest : 0)) * p.k / 1000; if (p.w && rest > p.g * .06) { lost += sp; pts += sp * 3 + p.w * Math.min(4, rest / 60); l.push({ id, rest: Math.round(rest), n, w: p.w, eur: rest * p.k / 1000 }); } } return { eur, lost, pts, stock, kinds, l }; }
  function thrift(all, Ls, cans, o, rnd) {
    const pers = o.pers || 1, eco = o.eco, wk = a => { const ctx = { used: {}, fam: {}, meat: 0, egg: 0, d: 0, eco }; let c = 0; a.forEach((b, d) => { ctx.d = d; c += cost(b, Ls[d], ctx); if (b.some(i => i.x.n.meat)) ctx.meat++; if (b.some(i => i.x.n.egg)) ctx.egg++; for (const i of b) { (ctx.used[i.x.id] ||= []).push({ d, slot: i.slot }); if (i.x.r.fam) ctx.fam[i.x.r.fam] = (ctx.fam[i.x.r.fam] || 0) + 1; } }); const r = rests(need(a, pers), o.pk); return { c: c + r.pts * 2.2 / Math.sqrt(pers) + r.eur / pers * (eco ? 9 : .35) + r.stock * (eco ? 2.2 : .3) + r.kinds * (eco ? 1.2 : .7), l: r.l }; };
    let cur = wk(all);
    for (let t = 0; t < (eco ? 7000 : 4500); t++) {
      const d = Math.floor(rnd() * all.length), old = all[d], b = old.map(i => ({ ...i })), j = Math.floor(rnd() * b.length), i = b[j], m = rnd();
      if (m < .3 && b.length > 1) { const k = (j + 1 + Math.floor(rnd() * (b.length - 1))) % b.length; i.q += STEP; b[k].q -= STEP; if (i.q > (i.slot === 3 ? 1.5 : 2.5) || b[k].q < .5) continue; }
      else { let L = cans[d][i.slot]; if (m < .75 && cur.l.length) { const z = cur.l[Math.floor(rnd() * cur.l.length)].id, f = L.filter(x => x.r.ing.some(y => y[0] === z)); if (f.length) L = f; } const x = L[Math.floor(rnd() * L.length)]; if (x.id === i.x.id) continue; const kc = i.x.n.k * i.q; i.x = x; i.q = Math.max(.5, Math.min(i.slot === 3 ? 1.5 : 2.5, rq(kc / x.n.k))); tune(b, Ls[d].T); }
      all[d] = b; const n = wk(all); if (n.c < cur.c) cur = n; else all[d] = old;
    }
  }
  // Wochenplan: viele Tageskombinationen durchrechnen und die beste behalten
  function generate(o, Ts, { recipes, foodBy, seed = 1 }) {
    const week = Array.isArray(Ts); let T = week ? Ts[0] : Ts;
    let z = seed % 2147483646 + 1; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647, P = pool(o, recipes, foodBy), snack = o.snack !== false, sp = SPLIT[snack ? 4 : 3], by = [0, 1, 2, 3].map(i => P.filter(x => x.s.includes(i) || (i === 1 && x.s.includes(2)) || (i === 2 && x.s.includes(1))));
    // Sparmodus: je Mahlzeit nur die günstigere Hälfte, bezogen auf Kalorien und Eiweiß
    if (o.eco && o.pk) { const c = new Map(P.map(x => [x, x.r.ing.reduce((a, y) => a + (Array.isArray(y) ? y[1] * (o.pk(y[0])?.k ?? 8) / 1000 : 0), 0) / (x.r.serv || 1) / (x.n.k + x.n.p * 8)])); by.forEach((l, i) => { if (l.length > 12) by[i] = [...l].sort((a, b) => c.get(a) - c.get(b)).slice(0, Math.max(12, Math.ceil(l.length * .5))); }); }
    const need = snack ? [0, 1, 2, 3] : [0, 1, 2], empty = need.filter(i => !by[i].length); if (empty.length) return { fail: empty, pool: by.map(x => x.length) };
    const ctx = { used: {}, fam: {}, meat: 0, egg: 0, d: 0 }, days = [], all = [], Ls = [], cans = [], eco = !!o.eco;
    for (let d = 0; d < 7; d++) {
      ctx.d = d; if (week) T = Ts[d]; const L = limits(o, T), dsp = T.peri ? sp.map((v, i) => v * (T.peri.around.includes(i) ? 1.22 : .84)) : sp; let best = null, bc = 1e9;
      // Nur Gerichte, die mit einer essbaren Portion den Anteil am Tag schaffen
      const can = by.map((l, i) => { const g = l.filter(x => x.n.k * (i === 3 ? 1.5 : 2.5) >= T.kcal * dsp[i] * .85); return g.length > 5 ? g : [...l].sort((a, b) => b.n.k - a.n.k).slice(0, 12); });
      for (let t = 0; t < 1400; t++) {
        const items = need.map(i => { const x = can[i][Math.floor(rnd() * can[i].length)]; return { x, slot: i, q: Math.max(.5, Math.min(i === 3 ? 1.5 : 2.5, rq(T.kcal * dsp[i] / x.n.k))) }; });
        tune(items, T);
        const c = cost(items, L, ctx); if (c < bc) { bc = c; best = items; }
      }
      if (best.some(i => i.x.n.meat)) ctx.meat++; if (best.some(i => i.x.n.egg)) ctx.egg++; for (const i of best) { (ctx.used[i.x.id] ||= []).push({ d, slot: i.slot }); if (i.x.r.fam) ctx.fam[i.x.r.fam] = (ctx.fam[i.x.r.fam] || 0) + 1; }
      all.push(best); Ls.push(L); cans.push(can);
    }
    if (o.pk) thrift(all, Ls, cans, o, rnd);
    for (const b of all) days.push([0, 1, 2, 3].map(s => b.filter(i => i.slot === s).map(i => ({ r: i.x.id, q: i.q }))));
    return { days, pool: by.map(x => x.length) };
  }
  // Andere Gerichte für einen Platz, die besten zuerst
  function alternatives(o, T, plan, d, slot, { recipes, foodBy, recBy }) {
    const P = pool(o, recipes, foodBy), L = limits(o, T), cur = plan.days[d][slot][0], ctx = { used: {}, meat: 0, egg: 0, d }; const rest = plan.days[d].flatMap((l, s) => s === slot ? [] : l.filter(i => i.r).map(i => ({ x: P.find(x => x.id === i.r), q: i.q, slot: s }))).filter(i => i.x);
    plan.days.forEach((x, dd) => dd !== d && x.forEach((l, s) => l.forEach(i => i.r && (ctx.used[i.r] ||= []).push({ d: dd, slot: s })))); plan.days.forEach((x, dd) => { if (dd !== d && x.flat().some(i => i.r && P.find(p => p.id === i.r)?.n.meat)) ctx.meat++; });
    const k = T.kcal - rest.reduce((a, i) => a + i.x.n.k * i.q, 0);
    return P.filter(x => x.id !== cur?.r && !rest.some(i => i.x.id === x.id) && (x.s.includes(slot) || (slot === 1 && x.s.includes(2)) || (slot === 2 && x.s.includes(1)))).map(x => { const q = Math.max(.5, Math.min(slot === 3 ? 1.5 : 2.5, rq(k / x.n.k))), it = { x, q, slot }; return { id: x.id, r: x.r, q, k: x.n.k * q, p: x.n.p * q, c: cost([...rest, it], L, { ...ctx, used: Object.fromEntries(Object.entries(ctx.used).map(([a, b]) => [a, b.slice(-1)])) }) }; }).filter(x => x.c < 400).sort((a, b) => a.c - b.c);
  }
  const itemSum = (i, recBy, foodBy) => { if (i.r) { const r = recBy(i.r); if (!r) return null; const n = nutri(r, foodBy), o = {}; for (const k in n) o[k] = n[k] * i.q; return o; } const f = foodBy(i.f); if (!f) return null; const x = ING[i.f], g = i.g / 100; return { k: f.k * g, p: f.p * g, c: f.c * g, f: f.f * g, fib: (x?.fib || 0) * g, sat: (x?.sat || 0) * g, salt: (x?.salt || 0) * g, veg: x?.fl.has('v') ? i.g : 0, meat: 0, part: !x }; };
  const daySum = (day, recBy, foodBy) => day.flat().reduce((a, i) => { const n = itemSum(i, recBy, foodBy); return n ? ADD(a, n, 1) : a; }, { k: 0, p: 0, c: 0, f: 0, fib: 0, sat: 0, salt: 0, veg: 0, meat: 0 });

  const AISLE = [['o', 'Obst und Gemüse'], ['b', 'Brot'], ['f', 'Fleisch und Fisch'], ['k', 'Kühlregal'], ['t', 'Tiefkühl'], ['v', 'Vorrat'], ['', 'Sonstiges']];
  // Anteil einer Mahlzeit am Tagesziel und die dazu passende Portion eines Rezepts
  const share = (o, slot) => SPLIT[o?.snack === false ? 3 : 4][slot] || .12;
  const fitQ = (o, T, r, kcal, slot) => { const s = slots(r), sl = s.includes(slot) ? slot : s[0]; return kcal > 0 ? Math.max(.5, Math.min(2.5, rq(T.kcal * share(o, sl) / kcal))) : 1; };
  // Einkaufsliste: gleiche Zutaten zusammenzählen
  function shop(plan, ds, pers, { recBy }) {
    const t = {}; for (const d of ds) for (const i of plan.days[d].flat()) { if (i.r) { const r = recBy(i.r); if (!r) continue; for (const x of r.ing) { const id = Array.isArray(x) ? x[0] : '=' + x.n, g = (Array.isArray(x) ? x[1] : x.g || 0) * i.q / (r.serv || 1) * pers; t[id] = (t[id] || 0) + g; } } else t[i.f] = (t[i.f] || 0) + i.g * pers; }
    const ord = Object.fromEntries(AISLE.map(([k], i) => [k, i])); return Object.entries(t).map(([id, g]) => ({ id: id[0] === '=' ? null : id, n: id[0] === '=' ? id.slice(1) : null, g: Math.ceil(g / 5) * 5, cat: ING[id]?.cat || '' })).sort((a, b) => ord[a.cat] - ord[b.cat]);
  }
  return { rests, ING, SWAP, DIET, ALLERGY, COND, CARE, AISLE, FLAGN, ban, adapt, nutri, pool, slots, generate, rescale, alternatives, itemSum, daySum, shop, limits, fitQ };
})();
