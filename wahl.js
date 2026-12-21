// Rezepte nach Vorlieben: Wünsche filtern, Lieblinge und „nicht mehr vorschlagen“
const PROT = { gefl: ['Geflügel', ['haehnchen', 'pute']], fleisch: ['Rind', ['rinderhack', 'rindersteak']], fisch: ['Fisch', ['lachs', 'thunfisch', 'kabeljau', 'forelle', 'garnelen']], ei: ['Ei', ['ei']], milch: ['Quark, Skyr, Käse', ['magerquark', 'skyr', 'huettenkaese', 'feta', 'joghurt', 'griech2', 'lfquark', 'lfskyr', 'lfhuette', 'lffeta', 'sojaquark']], tofu: ['Tofu und Soja', ['tofu', 'edamame']], huelsen: ['Hülsenfrüchte', ['linsen', 'linsenrot', 'kichererbsen', 'kidney', 'schwarzebohnen', 'weissebohnen', 'hummus']] };
const RF0 = { slot: '', min: 0, prot: [], extra: [], plan: false }, rfil = () => ({ ...RF0, ...(D.main.recf || {}) }), rate = id => D.main.rate?.[id] || 0, rfN = () => { const f = rfil(); return (f.slot !== '') + !!f.min + f.prot.length + f.extra.length; };
const wantIds = () => { const f = rfil(); return f.plan ? f.prot.flatMap(p => PROT[p][1]) : []; };
function wishOk(r, f = rfil()) {
  if (rate(r.id) < 0) return false; const n = recSum(r), has = l => r.ing.some(i => Array.isArray(i) && l.includes(i[0]));
  if (f.slot !== '' && !Meal.slots(r).includes(+f.slot)) return false; if (f.min && r.min > f.min) return false; if (f.prot.length && !f.prot.some(p => has(PROT[p][1]))) return false;
  return f.extra.every(x => x === 'fav' ? rate(r.id) > 0 : x === 'low' ? n.c * 4 < n.k * .26 : x === 'prot' ? n.p * 4 >= n.k * .25 : x === 'cheap' ? (recCost(r) ?? 99) * myQ(r) <= 2.5 : x === 'leicht' ? n.k * myQ(r) <= 500 : true);
}
let RW = null;
A.wish = () => { RW = clone(rfil()); drawWish(); };
function drawWish() {
  const c = (k, l, multi) => `<div class="chips wrapc">${l.map(([v, n]) => `<button class="chip" data-a="wishset" data-k="${k}" data-v="${v}" ${multi ? 'data-m="1"' : ''} aria-pressed="${multi ? RW[k].includes(v) : String(RW[k]) === String(v)}">${n}</button>`).join('')}</div>`, n = allRec().filter(r => (r.ok !== false || r.own) && wishOk(r, RW)).length;
  openSheet('Worauf hast du Lust?', `<div class="lab">Mahlzeit${c('slot', [['', 'Egal'], ...SLOTN.map((s, i) => [i, s])])}</div><div class="lab">Hauptzutat${c('prot', Object.entries(PROT).map(([k, v]) => [k, v[0]]), 1)}</div><div class="lab">Zeit${c('min', [[0, 'Egal'], [10, '10 Min.'], [20, '20 Min.'], [35, '35 Min.']])}</div><div class="lab">Außerdem${c('extra', [['fav', 'Lieblinge'], ['prot', 'Viel Eiweiß'], ['low', 'Wenig Kohlenhydrate'], ['leicht', 'Bis 500 kcal'], ['cheap', 'Günstig, bis 2,50 €']], 1)}</div>
  <label class="sw">Hauptzutaten auch im Ernährungsplan bevorzugen<input type="checkbox" data-i="wishplan" ${RW.plan ? 'checked' : ''}></label><button class="row panel" style="display:flex" data-a="assist"><span class="g"><b>Ernährungsweise und Unverträglichkeiten</b><span class="s">${dietLine()}</span></span>${ic('right')}</button>
  <div class="btns foot"><button class="b" data-a="wishgo">${n === 1 ? 'Ein Rezept' : `${n} Rezepte`} zeigen</button><button class="b l" data-a="wishclear">Zurücksetzen</button></div>`);
}
A.wishset = d => { if (d.m) { const l = RW[d.k], i = l.indexOf(d.v); i < 0 ? l.push(d.v) : l.splice(i, 1); } else RW[d.k] = d.k === 'min' ? +d.v : d.v === '' ? '' : +d.v; redraw(drawWish); };
I.wishplan = (_, el) => { RW.plan = el.checked; };
A.wishgo = () => { Store.put('main', 'recf', RW); S.rtag = ''; closeSheet(); render(); if (RW.plan && RW.prot.length && mplan()?.kind === 'auto') toast('Soll dein Plan neu erstellt werden?', () => A.preroll(), 'Ja'); }; A.wishclear = () => { RW = clone(RF0); drawWish(); };
A.fav = d => { const o = clone(D.main.rate || {}), v = +d.v; o[d.id] === v ? delete o[d.id] : o[d.id] = v; Store.put('main', 'rate', o); render(1); if (sheet.open && R) drawRec(); toast(o[d.id] > 0 ? 'Bei deinen Lieblingen gemerkt' : o[d.id] < 0 ? 'Wird dir nicht mehr vorgeschlagen' : 'Bewertung entfernt'); };
A.hated = () => { const l = allRec().filter(r => rate(r.id) < 0); openSheet('Ausgeblendete Rezepte', `<div class="list">${l.map(r => `<div class="row">${entryPic({ rid: r.id, n: r.n })}<span class="g"><b>${esc(r.n)}</b></span><button class="t" data-a="unhate" data-id="${esc(r.id)}">Wieder zeigen</button></div>`).join('')}</div>`); };
A.unhate = d => { const o = clone(D.main.rate); delete o[d.id]; Store.put('main', 'rate', o); render(1); allRec().some(r => rate(r.id) < 0) ? A.hated() : closeSheet(); };
// Angaben für den Planer: Ernährungsweise, Lieblinge, Ausgeblendetes und gewünschte Hauptzutaten
const pDiet = () => { const r = D.main.rate || {}, ids = v => Object.keys(r).filter(id => r[id] === v); return { ...dietE(), fav: ids(1), hate: ids(-1), want: wantIds() }; };
