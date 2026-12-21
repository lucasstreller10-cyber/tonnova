// Lebensmittelsuche: eigene Liste, Alltagsliste und Bundeslebensmittelschlüssel. Läuft komplett auf dem Gerät.
const FoodDB = (() => {
  const fold = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[éèê]/g, 'e').replace(/[çć]/g, 'c').replace(/[áàâã]/g, 'a').replace(/[íî]/g, 'i').replace(/ñ/g, 'n').replace(/[^a-z0-9%]+/g, ' ').trim();
  // Wie Leute suchen → wie es in der Liste heißt
  const SYN = { brokkoli: ['broccoli', 'brokkoli'], eier: ['ei', 'eier', 'huehnerei'], semmel: ['broetchen', 'semmel'], semmeln: ['broetchen'], schrippe: ['broetchen'], weckle: ['broetchen'], wecken: ['broetchen'], krapfen: ['krapfen', 'berliner'], karotte: ['moehre', 'karotte'], karotten: ['moehre', 'karotte'], moehren: ['moehre'], blaubeere: ['heidelbeeren', 'heidelbeere'], blaubeeren: ['heidelbeeren', 'heidelbeere'], proteinpudding: ['protein pudding'], eiweisspudding: ['protein pudding'], hafermilch: ['haferdrink', 'hafermilch'], mandelmilch: ['mandeldrink'], sojamilch: ['sojadrink'], kokosmilch: ['kokosmilch', 'kokosdrink'], haehnchen: ['haehnchen', 'huhn', 'huehner'], huehnchen: ['haehnchen', 'huhn'], huehnerbrust: ['haehnchenbrust'], chicken: ['chicken', 'haehnchen'], hack: ['hack'], hackfleisch: ['hackfleisch', 'hack'], fanta: ['fanta'], sprite: ['sprite'], cola: ['cola'], gummibaeren: ['gummibaerchen'], haribo: ['gummibaerchen', 'fruchtgummi'], weingummi: ['fruchtgummi'], nutella: ['nutella'], milka: ['alpenmilch', 'vollmilchschoko'], schoki: ['schokolade'], schoko: ['schoko'], burger: ['burger'], pommes: ['pommes'], nudeln: ['nudeln', 'teigwaren'], spaghetti: ['spaghetti', 'nudeln'], pasta: ['nudeln', 'pasta', 'teigwaren'], penne: ['nudeln'], fusilli: ['nudeln'], weintrauben: ['trauben', 'weintraube'], traube: ['traube'], mandarinen: ['mandarine'], shake: ['shake'], whey: ['whey'], eiweisspulver: ['protein pulver', 'proteinpulver'], proteinpulver: ['whey', 'proteinpulver'], eiweissshake: ['proteinshake'], eiweissriegel: ['proteinriegel'], sahne: ['sahne', 'rahm'], schlagsahne: ['schlagsahne'], creme: ['creme'], hotdog: ['hot dog'], bbq: ['bbq'], veggie: ['vegetarisch'], cheesecake: ['kaesekuchen'], fries: ['pommes'], wasser: ['wasser'], tee: ['tee'], kaese: ['kaese', 'gouda'], wurst: ['wurst'], stulle: ['brot'], butterbrot: ['brot'], baguette: ['baguette'], paprika: ['paprika'], bier: ['bier'], pils: ['pils'], weizen: ['weizen'], wein: ['wein'], kebab: ['kebab', 'doener'], kebap: ['kebab', 'doener'], duerum: ['duerum'], yufka: ['duerum'], tk: ['tiefgefroren', 'tk'], light: ['light', 'leicht', 'fettreduziert'], roehrei: ['ruehrei'], oliven: ['olive'], bacon: ['bacon', 'fruehstuecksspeck', 'speck'], erdnussbutter: ['erdnussbutter', 'erdnussmus'], cashewkerne: ['cashew'], cashewkern: ['cashew'], energy: ['energydrink'], redbull: ['red bull'], smoothie: ['smoothie'], wrap: ['wrap', 'weizentortilla'], pancake: ['pancake'], aubergine: ['aubergine'], mango: ['mango'], quark: ['quark'], thunfisch: ['thunfisch'], sushi: ['sushi'], aperol: ['aperol'] };
  let list = null, vocab = null;
  const make = (id, n, k, p, c, f, pn, pg, src) => { const s = fold(n); return { id, n, k: +k, p: +p, c: +c, f: +f, pn: pn || null, pg: pg ? +pg : null, src, s, w: s.split(' ') }; };
  const slug = n => 'x' + fold(n).replace(/[^a-z0-9]+/g, '-').slice(0, 60);
  // Übliche Portion aus dem Namen, damit man nicht immer Gramm schätzen muss
  const PORT = [[/broetchen|semmel/, 'Stück', 60], [/toast/, 'Scheibe', 28], [/knaecke/, 'Scheibe', 10], [/brot\b|brot /, 'Scheibe', 50], [/croissant/, 'Stück', 60], [/huehnerei|^ei /, 'Stück', 60], [/apfel (roh|geschaelt)|birne roh|pfirsich roh|orange roh|nektarine roh/, 'Stück', 150], [/^banane roh/, 'Stück', 120], [/mandarine roh|clementine roh|kiwi roh|pflaume roh|aprikose roh/, 'Stück', 60], [/saft|drink|limonade|schorle|nektar|cola|wasser|eistee|milch (frisch|h )|buttermilch|kefir|ayran|molke/, 'Glas', 200], [/kaffee|tee |cappuccino|kakao \(getr|espresso/, 'Tasse', 200], [/bier|pils|weizen(bier)?|radler|\bale\b/, 'Glas', 330], [/wein|sekt|champagner/, 'Glas', 150], [/likoer|schnaps|wodka|rum|whisk|brand|gin/, 'Glas', 40], [/joghurt|quark|skyr|pudding|griess|dickmilch/, 'Portion', 150], [/ oel|oel$|oel |butter$|margarine|schmalz/, 'EL', 10], [/konfituere|marmelade|honig|sirup|creme.*brot|mus$/, 'EL', 20], [/ketchup|senf|mayonnaise|dressing|dip/, 'EL', 15], [/wurst|salami|schinken|aufschnitt|mortadella/, 'Scheibe', 20], [/kaese|gouda|emmentaler|edamer/, 'Scheibe', 30], [/suppe|eintopf|bruehe/, 'Teller', 350], [/torte|kuchen|kranz|strudel/, 'Stück', 110], [/keks|plaetzchen|waffel/, 'Stück', 10], [/nuss|mandel|kerne|pistazie|cashew/, 'Handvoll', 30], [/schokolade|praline/, 'Stück', 10], [/speiseeis|eis$/, 'Kugel', 60], [/salat/, 'Portion', 150]];
  const byLetter = { X: ['Portion', 300], Y: ['Portion', 250], U: ['Portion', 150], V: ['Portion', 150], T: ['Portion', 150], G: ['Portion', 150], F: ['Portion', 125], K: ['Portion', 200], C: ['Portion', 60], E: ['Portion', 100], H: ['Portion', 100] };
  function portion(f) { if (f.pg) return f; const s = f.s, hit = !/^[xy]/i.test(f.code || '') && PORT.find(p => p[0].test(s)); if (hit) { f.pn = hit[1]; f.pg = hit[2]; } else { const l = byLetter[(f.code || '')[0]]; if (l) { [f.pn, f.pg] = l; } } return f; }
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
