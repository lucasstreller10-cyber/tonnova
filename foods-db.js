// Lebensmittelsuche: eigene Liste, Alltagsliste und Bundeslebensmittelschlüssel. Läuft komplett auf dem Gerät.
const FoodDB = (() => {
  const fold = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[éèê]/g, 'e').replace(/[çć]/g, 'c').replace(/[áàâã]/g, 'a').replace(/[íî]/g, 'i').replace(/ñ/g, 'n').replace(/[^a-z0-9%]+/g, ' ').trim();
  // Wie Leute suchen → wie es in der Liste heißt
  const SYN = { brokkoli: ['broccoli', 'brokkoli'], eier: ['ei', 'eier', 'huehnerei'], semmel: ['broetchen', 'semmel'], semmeln: ['broetchen'], schrippe: ['broetchen'], weckle: ['broetchen'], wecken: ['broetchen'], krapfen: ['krapfen', 'berliner'], karotte: ['moehre', 'karotte'], karotten: ['moehre', 'karotte'], moehren: ['moehre'], blaubeere: ['heidelbeeren', 'heidelbeere'], blaubeeren: ['heidelbeeren', 'heidelbeere'], proteinpudding: ['protein pudding'], eiweisspudding: ['protein pudding'], hafermilch: ['haferdrink', 'hafermilch'], mandelmilch: ['mandeldrink'], sojamilch: ['sojadrink'], kokosmilch: ['kokosmilch', 'kokosdrink'], haehnchen: ['haehnchen', 'huhn', 'huehner'], huehnchen: ['haehnchen', 'huhn'], huehnerbrust: ['haehnchenbrust'], chicken: ['chicken', 'haehnchen'], hack: ['hack'], hackfleisch: ['hackfleisch', 'hack'], fanta: ['fanta'], sprite: ['sprite'], cola: ['cola'], gummibaeren: ['gummibaerchen'], haribo: ['gummibaerchen', 'fruchtgummi'], weingummi: ['fruchtgummi'], nutella: ['nutella'], milka: ['alpenmilch', 'vollmilchschoko'], schoki: ['schokolade'], schoko: ['schoko'], burger: ['burger'], pommes: ['pommes'], nudeln: ['nudeln', 'teigwaren'], spaghetti: ['spaghetti', 'nudeln'], pasta: ['nudeln', 'pasta', 'teigwaren'], penne: ['nudeln'], fusilli: ['nudeln'], weintrauben: ['trauben', 'weintraube'], traube: ['traube'], mandarinen: ['mandarine'], shake: ['shake'], whey: ['whey'], eiweisspulver: ['protein pulver', 'proteinpulver'], proteinpulver: ['whey', 'proteinpulver'], eiweissshake: ['proteinshake'], eiweissriegel: ['proteinriegel'], sahne: ['sahne', 'rahm'], schlagsahne: ['schlagsahne'], creme: ['creme'], hotdog: ['hot dog'], bbq: ['bbq'], veggie: ['vegetarisch'], cheesecake: ['kaesekuchen'], fries: ['pommes'], wasser: ['wasser'], tee: ['tee'], kaese: ['kaese', 'gouda'], wurst: ['wurst'], stulle: ['brot'], butterbrot: ['brot'], baguette: ['baguette'], paprika: ['paprika'], bier: ['bier'], pils: ['pils'], weizen: ['weizen'], wein: ['wein'], kebab: ['kebab', 'doener'], kebap: ['kebab', 'doener'], duerum: ['duerum'], yufka: ['duerum'], tk: ['tiefgefroren', 'tk'], light: ['light', 'leicht', 'fettreduziert'], roehrei: ['ruehrei'], oliven: ['olive'], bacon: ['bacon', 'fruehstuecksspeck', 'speck'], erdnussbutter: ['erdnussbutter', 'erdnussmus'], cashewkerne: ['cashew'], cashewkern: ['cashew'], energy: ['energydrink'], redbull: ['red bull'], smoothie: ['smoothie'], wrap: ['wrap', 'weizentortilla'], pancake: ['pancake'], aubergine: ['aubergine'], mango: ['mango'], quark: ['quark'], thunfisch: ['thunfisch'], sushi: ['sushi'], aperol: ['aperol'] };
  let list = null, vocab = null;
  const make = (id, n, k, p, c, f, pn, pg, src) => { const s = fold(n); return { id, n, k: +k, p: +p, c: +c, f: +f, pn: pn || null, pg: pg ? +pg : null, src, s, w: s.split(' ') }; };
  const slug = n => 'x' + fold(n).replace(/[^a-z0-9]+/g, '-').slice(0, 60);
  // Übliche Portion nach Lebensmittelgruppe (erster Buchstabe im Schlüssel) und Name, damit man nicht immer Gramm schätzen muss.
  // Reihenfolge zählt, die letzte Regel je Gruppe gilt für den Rest. Dritter Wert: Gramm.
  const DRY = /pulver|trockenprodukt|konzentrat|extrakt/;
  const PORT = {
    B: [[/paniermehl|broesel|croutons/, 'EL', 10], [/toast/, 'Scheibe', 28], [/knaecke/, 'Scheibe', 10], [/broetchen|semmel|croissant|hoernchen/, 'Stück', 60], [/brezel|bagel|fladen|baguette/, 'Stück', 85], [/./, 'Scheibe', 50]],
    C: [[/drink/, 'Glas', 200], [/schokolade mit/, 'Stück', 10], [/kleie|keime|staerke/, 'EL', 10], [/gekocht|gegart|geduenstet/, 'Portion', 180], [/muesli|flocken/, 'Portion', 50], [/reis|couscous|bulgur|hirse|quinoa|graupen/, 'Portion', 60], [/./, 'Portion', 40]],
    D: [[/lebkuchen|pfefferkuchen/, 'Stück', 35], [/torte|kuchen|kranz|strudel|stollen|sahnerolle|roulade/, 'Stück', 100], [/keks|plaetzchen|waffel|makrone|spritzgebaeck|butterkeks|loeffelbiskuit|zwieback|printe/, 'Stück', 10], [/cracker|stange|chips|flips|salzgebaeck|kaesegebaeck/, 'Handvoll', 30], [/./, 'Stück', 70]],
    E: [[/eigelb/, 'Stück', 20], [/eiklar|eiweiss/, 'Stück', 35], [/teigware|nudel|spaetzle|spaghetti|gnocchi/, 'Portion', f => f.k > 250 ? 100 : 200], [/ei\b/, 'Stück', 60], [/./, 'Portion', 100]],
    F: [[/mus$/, 'EL', f => f.k > 300 ? 20 : 50], [/saft|nektar/, 'Glas', 200], [/getrocknet|trocken|kandiert/, 'Handvoll', 30], [/^banane roh/, 'Stück', 120], [/^(apfel|birne|pfirsich|orange|nektarine)( geschaelt)? roh/, 'Stück', 150], [/^(mandarine|clementine|kiwi|pflaume|aprikose|feige)( geschaelt)? roh/, 'Stück', 60], [/^avocado/, 'Portion', 75], [/./, 'Portion', 125]],
    G: [[/saft/, 'Glas', 200], [/roestzwiebel/, 'EL', 10], [/getrocknet|(^| )petersilie|schnittlauch|dill|basilikum|kresse|kerbel|estragon|knoblauch|ingwer|meerrettich|minze|oregano|thymian|rosmarin|salbei|koriander|majoran/, 'EL', 5], [/olive/, 'Portion', 30], [/./, 'Portion', 150]],
    H: [[/drink/, 'Glas', 200], [/kokosmilch/, 'Portion', 100], [/joghurt|dessert/, 'Portion', 150], [/wurst|wuerst|schnitzel/, 'Portion', 80], [/leinsamen|sesam|chia|mohn|hanfsamen/, 'EL', 10], [/mus$|creme|butter/, 'EL', 20], [/./, 'Portion', f => f.k > 420 ? 30 : f.k > 240 ? 60 : 125, f => f.k > 420 && /nuss|mandel|kern|pistazie|cashew|kokos/.test(f.s) && !/mehl|alternative/.test(f.s) && 'Handvoll']],
    K: [[/chips|sticks/, 'Handvoll', 30], [/staerke|flocken/, 'EL', 10], [/roesti|kroketten|pommes|puffer|wedges|frittiert/, 'Portion', 150], [/getrocknet$/, 'Portion', 10], [/pilz|champignon|pfifferling|seitling|morchel|trueffel|shiitake/, 'Portion', 100], [/./, 'Portion', f => f.k > 250 ? 60 : 200]],
    M: [[/speiseeis|eis$|eiscreme/, 'Kugel', 60], [/trinkjoghurt|kefir/, 'Glas', 200], [/joghurt|quark|skyr|dickmilch|pudding|griess|dessert|milchreis/, 'Portion', 150], [/huettenkaese|koerniger/, 'Portion', 100], [/ i tr\b/, 'Portion', 30], [/kondensmilch|sahne|schmand|creme fraiche|kaffeeweisser/, 'EL', 15], [/kaese|mozzarella|feta|gouda|parmesan|ricotta|mascarpone|cheddar|brie|camembert/, 'Portion', 30], [/milch|kefir|ayran|molke|drink|kakao|lassi/, 'Glas', 200], [/./, 'Portion', f => f.k > 200 ? 30 : 150]],
    N: [[/kaffee\S*pulver/, 'TL', 2], [/eistee/, 'Glas', 200], [/espresso/, 'Tasse', 40], [/kaffee|tee\b|cappuccino|kakao|latte/, 'Tasse', 200], [/sirup/, 'EL', 20], [/./, 'Glas', 200]],
    P: [[/bier|pils|radler|\bale\b|koelsch|alt\b/, 'Glas', 330], [/bowle|cocktail|gluehwein|cider|apfelwein|schorle/, 'Glas', 200], [/./, 'Glas', f => f.k > 130 ? 40 : 150]],
    Q: [[/kaesealternative/, 'Portion', 30], [/./, 'EL', 10]],
    R: [[/zucker|salz|gewuerz|pfeffer|hefe|backpulver|gelatine|suessstoff/, 'TL', 4], [/bruehe|fond/, 'Teller', f => f.k > 60 ? 10 : 300], [/./, 'EL', 15]],
    S: [[/zucker|suessstoff/, 'TL', 5], [/schaumkuss/, 'Stück', 28], [/konfituere|marmelade|gelee|honig|sirup|aufstrich|nougatcreme$|creme$|mus$/, 'EL', 20], [/speiseeis|eis\b|sorbet|eiscreme/, 'Kugel', 60], [/riegel/, 'Riegel', 40], [/bonbon|dragee|kaugummi|pastille/, 'Stück', 5], [/schokolade|praline|trueffel|krokant/, 'Stück', 10], [/./, 'Portion', 25]],
    T: [[/kaviar|rogen/, 'EL', 15], [/geraeuchert|konserve|mariniert|gesalzen|getrocknet| oel|matjes/, 'Portion', 75], [/./, 'Portion', 150]],
    U: [[/fettgewebe|knochenmark|speck\b|schwarten?$|talg/, 'Portion', 20], [/./, 'Portion', 150]],
    V: [[/fettgewebe|(^| )haut$/, 'Portion', 20], [/./, 'Portion', 150]],
    W: [[/leberkaese|fleischkaese/, 'Scheibe', 120], [/wiener|bratwurst|bockwurst|wuerstchen|weisswurst|currywurst|knacker|frankfurter|grillwurst|rostbratwurst/, 'Stück', 100], [/leberwurst|teewurst|mettwurst|streich|pastete|schmalz|mett\b/, 'Portion', 30], [/sue?lze|aspik/, 'Scheibe', 50], [/./, 'Scheibe', 20]],
    X: [[/suppeneinlage/, 'Portion', 50], [/teig\b/, 'Portion', 80], [/baguette|flaedle/, 'Stück', 100], [/pizza|flammkuchen/, 'Stück', 300], [/grissini|cracker/, 'Portion', 30], [/dressing|marinade|mayonnaise|aioli|pesto|remoulade|vinaigrette|salsa|dip\b|butter$|brotwuerfel/, 'EL', 15], [/sauce/, f => f.k > 250 ? 'EL' : 'Portion', f => f.k > 250 ? 15 : 80], [/suppe|eintopf|bruehe/, 'Teller', 350], [/^(\S*(broetchen|brezel|brot|toast|bagel|baguette|croissant))\b/, 'Stück', 100], [/muesli|granola/, 'Portion', 60], [/teig\b/, 'Portion', 80], [/kuchen|torte|strudel/, 'Stück', 110], [/salat|gemuese|puree|pueree|reis|nudel|kartoffel/, 'Portion', 200], [/./, 'Portion', 250]],
    Y: [[/suppeneinlage/, 'Portion', 50], [/butter$|dressing|mayonnaise|aioli/, 'EL', 10], [/teig\b/, 'Portion', 80], [/pommes/, 'Portion', 200], [/buttercreme|krokant|glasur|fuellung/, 'Portion', 30], [/sauce/, f => f.k > 250 ? 'EL' : 'Portion', f => f.k > 250 ? 15 : 80], [/suppe|eintopf|bruehe/, 'Teller', 350], [/kuchen|torte|strudel/, 'Stück', 110], [/creme|pudding|mousse|dessert|quark|joghurt|kompott|flammeri/, 'Portion', 150], [/steak|kotelett|schnitzel|filet|frikadelle|bulette|braten|gebraten|gegrillt|paniert|baellchen/, 'Portion', 150], [/./, 'Portion', 250]]
  };
  const val = (v, f) => typeof v === 'function' ? v(f) : v;
  function portion(f) {
    if (f.pg) return f; const code = (f.code || '')[0], L = PORT[code]; if (!L) return f;
    // Bei Gerichten und Mischungen zählt, was vorne steht: „Kartoffelsalat mit Marinade“ ist ein Salat, keine Marinade
    const head = 'DMSUVXY'.includes(code) && !/suppeneinlage/.test(f.s) ? fold(f.n.replace(/\([^)]*\)/g, '').split(/,| (?:mit|ohne|in|im|von|vom|aus|auf|zubereitet) /)[0]).trim() || f.s : f.s;
    if (DRY.test(head) && f.k > 120 && !/kaffee\S*pulver/.test(head)) { f.pn = 'Portion'; f.pg = 20; return f; }
    const r = L.find(x => x[0].test(head)); f.pn = r[3]?.(f) || val(r[1], f); f.pg = val(r[2], f);
    // Sehr energiereiches wird in kleineren Mengen gegessen
    if (f.pn === 'Portion' && f.k * f.pg > 65000) f.pg = Math.max(20, Math.round(5500 / f.k) * 10); return f;
  }
  function all() {
    if (list) return list; if (typeof BLS === 'undefined') return FOODS.map(f => ({ ...f, s: fold(f.n), w: fold(f.n).split(' '), src: 0 }));
    list = FOODS.map(f => { const s = fold(f.n); return { ...f, s, w: s.split(' '), src: 0 }; });
    for (const l of ALLTAG.split('\n')) { const [n, k, p, c, f, pn, pg] = l.split('|'); list.push(make(slug(n), n, k, p, c, f, pn, pg, 1)); }
    for (const l of BLS.split('\n')) { const [code, n, k, p, c, f] = l.split('|'), o = make('b' + code, n, k, p, c, f, null, null, 2); o.code = code; list.push(o); }
    return list;
  }
  let map = null; const byId = id => { if (!/^[bx]/.test(id || '')) return null; map ||= new Map(all().map(f => [f.id, f])); const f = map.get(id); return f ? portion(f) : null; };
  const stem = w => w.length > 4 ? w.replace(/(en|er|es|n|e|s)$/, '') : w;
  // 0 ganzes Wort, 1 Wortanfang, 2 im Wort, 9 nichts
  const hit = (f, w) => { let b = 9; if (w.includes(' ')) return f.s.startsWith(w) ? 0 : (' ' + f.s).includes(' ' + w) ? .4 : 9; for (let i = 0; i < f.w.length; i++) { const x = f.w[i]; const v = x === w ? (i ? .4 : 0) : x.startsWith(w) ? (i ? 1.3 : .8) + Math.min(.6, (x.length - w.length) / 14) : w.length > 2 && x.includes(w) ? 2 + (x.endsWith(w) ? -.4 : .2) : 9; if (v < b) b = v; } return b; };
  const RARE = /hirn|niere|lunge|herz|zunge|leber (?!kaese)|innereien|blut|euter|fettgewebe|schwarte|pansen|bries|pulver|konserve|instant|trockenprodukt|glutenfrei|saeugling|schaf |ziege |pferd|hammel/;
  function rank(words, pool) {
    const alts = words.map(w => SYN[w] || (stem(w) !== w ? [w, stem(w)] : [w])), out = [];
    for (const f of pool) {
      let s = 0; for (const a of alts) { let b = 9; for (let i = 0; i < a.length; i++) { const v = hit(f, a[i]) + i * .25; if (v < b) b = v; } if (b >= 9) { s = 99; break; } s += b; }
      if (s >= 90) continue;
      const c = f.code?.[0]; s += f.w.length * .11 + f.s.length / 160 - (f.own ? 1.2 : f.src === 0 ? .9 : f.src === 1 ? .75 : 0);
      if (c && 'UVT'.includes(c)) s += .25; if (c === 'R' || c === 'Q') s += .1; if (f.src === 2 && RARE.test(f.s)) s += .9; if (/ roh$/.test(f.s) && c && 'FG'.includes(c)) s -= .3;
      out.push([s, f]);
    }
    return out.sort((a, b) => a[0] - b[0]);
  }
  // Tippfehler: nächstes bekanntes Wort mit höchstens ein bis zwei Abweichungen
  function near(a, b, max) { if (Math.abs(a.length - b.length) > max) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i), pp; for (let i = 1; i <= a.length; i++) { const c = [i]; let m = i; for (let j = 1; j <= b.length; j++) { let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, pp[j - 2] + 1); c[j] = v; if (v < m) m = v; } if (m > max) return 9; pp = p; p = c; } return p[b.length]; }
  function fix(w, pool) { if (w.length < 4) return w; if (!vocab) { vocab = new Map(); for (const f of pool) for (const x of f.w) if (x.length > 3) vocab.set(x, (vocab.get(x) || 0) + (f.src < 2 ? 5 : 1)); } const max = w.length > 7 ? 2 : 1; let best = null, bs = 9; for (const [x, n] of vocab) { const d = near(w, x, max) - Math.min(.4, n / 100) + (x[0] === w[0] ? 0 : .3); if (d < bs) { bs = d; best = x; } } return bs <= max ? best : w; }
  function search(q, own = [], limit = 60) {
    const words = fold(q).split(' ').filter(Boolean); if (!words.length) return { hits: [], q };
    const pool = own.map(f => ({ ...f, s: fold(f.n), w: fold(f.n).split(' '), src: 0, own: 1 })).concat(all());
    let r = rank(words, pool), as = null;
    if (!r.length) { const w2 = words.map(w => pool.some(f => hit(f, stem(w)) < 9) || SYN[w] ? w : fix(w, pool)); if (w2.join() !== words.join()) { r = rank(w2, pool); if (r.length) as = w2.join(' '); } }
    if (!r.length && words.length > 1) { r = words.flatMap(w => rank([w], pool).slice(0, 12)).sort((a, b) => a[0] - b[0]); }
    const seen = new Set(), hits = []; for (const [, f] of r) { if (seen.has(f.s)) continue; seen.add(f.s); hits.push(portion(f)); if (hits.length >= limit) break; }
    return { hits, as };
  }
  return { search, byId, all, fold, count: () => all().length };
})();
