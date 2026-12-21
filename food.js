// Ernährungstagebuch, Rezepte, Einkaufsliste
const MEALS = ['Frühstück', 'Mittagessen', 'Abendessen', 'Snacks'];
const nowMeal = () => { const h = new Date().getHours(); return h < 11 ? 0 : h < 15 ? 1 : h < 17 ? 3 : h < 22 ? 2 : 3; };
const macLine = n => `${Math.round(n.p)} g Eiweiß, ${Math.round(n.c)} g KH, ${Math.round(n.f)} g Fett`;
function foodSummary(s, t) {
  return `<div class="panel"><div class="eat">${kcalRing(s.k, t.kcal)}
  <div class="mac">${[['p', 'Eiweiß', 'pro'], ['c', 'Kohlenhydrate', 'car'], ['f', 'Fett', 'fat']].map(([k, l, c]) => `<div><p><span class="s">${l === 'Kohlenhydrate' ? 'Kohlenh.' : l}</span><span><b>${Math.round(s[k])}</b> / ${t[k]} g</span></p>${track(s[k], t[k], c)}</div>`).join('')}</div></div><p class="s"><b class="n" style="color:var(--ink)">${nf(s.k, 0)}</b> von ${nf(t.kcal, 0)} kcal gegessen</p></div>`;
}
V.essen = () => {
  const d = day(), f = d.food || [], s = Core.sum(f), t = goalT(), prev = day(Core.addDays(S.date, -1)).food || [];
  return head('Essen', '', `<div class="hd" style="margin-top:12px;flex-wrap:nowrap"><button class="icb" style="margin:0" data-a="dstep" data-n="-1" aria-label="Vorheriger Tag">${ic('left')}</button><b>${Core.diffDays(S.date, today()) < 2 ? dRel(S.date) + ', ' + dShort(S.date) : dLong(S.date)}</b><button class="icb" style="margin:0;${S.date >= today() ? 'opacity:.35' : ''}" data-a="dstep" data-n="1" aria-label="Nächster Tag" ${S.date >= today() ? 'disabled' : ''}>${ic('right')}</button></div>`) +
  `<main class="wrap"><div class="two"><section>${foodSummary(s, t)}<button class="b w" data-a="addfood" data-date="${S.date}">${ic('plus')}Essen eintragen</button>${water(S.date)}</section>
  <div style="display:grid;gap:26px">${MEALS.map((m, i) => { const l = f.filter(e => e.meal === i), k = Core.sum(l); return `<section style="gap:4px"><div class="hd"><h2>${m}</h2><button class="t" data-a="addfood" data-date="${S.date}" data-m="${i}">${l.length ? `${nf(k.k, 0)} kcal` : ''} <span class="rnd" style="width:36px;height:36px;background:var(--card);color:var(--ink)">${ic('plus')}</span></button></div><div class="list">${l.map(e => `<button class="row" data-a="editfood" data-id="${esc(e.id)}"><span class="g"><b>${esc(e.n)}</b><span class="s">${e.g ? nf(e.g, 0) + ' g' : e.qty ? `${nf(e.qty)} ${e.qty === 1 ? 'Portion' : 'Portionen'}` : 'geschätzt'}, ${Math.round(e.p || 0)} g Eiweiß</span></span><span class="r n">${nf(e.k, 0)}</span></button>`).join('')}</div></section>`; }).join('')}
  ${!f.length && prev.length ? `<button class="b l" data-a="copyday">Alles von ${Core.diffDays(S.date, today()) ? 'dem Tag davor' : 'gestern'} übernehmen</button>` : ''}</div></div></main>`;
};
A.dstep = d => { const n = Core.addDays(S.date, +d.n); if (n <= today()) { S.date = n; render(); } };
A.copyday = () => { const prev = day(Core.addDays(S.date, -1)).food; setDay(S.date, { food: prev.map(e => ({ ...clone(e), id: uid('e') })) }); render(1); toast('Übernommen', () => { setDay(S.date, { food: [] }); render(1); }); };
let F = { date: today(), meal: 0 };
const addEntries = (list, date = F.date) => { const old = clone(day(date).food || []); setDay(date, { food: [...old, ...list] }); render(1); return () => { setDay(date, { food: old }); render(1); }; };
A.addfood = d => { F = { date: d.date || today(), meal: d.m != null ? +d.m : nowMeal(), q: '' }; foodSheet(); };
const mealPick = () => `<div class="chips wrapc" role="group" aria-label="Mahlzeit">${MEALS.map((m, i) => `<button class="chip" data-a="meal" data-m="${i}" aria-pressed="${F.meal === i}">${m}</button>`).join('')}</div>`;
A.meal = d => { F.meal = +d.m; document.querySelectorAll('#sheet [data-a=meal]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === d.m)); };
function recent() { const seen = new Set(), out = []; for (const k of Object.keys(D.days).sort().reverse().slice(0, 21)) for (const e of [...(D.days[k].food || [])].reverse()) { const id = e.fid || e.rid; if (!id || seen.has(id)) continue; seen.add(id); out.push(e); if (out.length > 11) return out; } return out; }
function foodRows() {
  const q = Core.norm(F.q || '');
  if (!q) { const r = recent(); return (r.length ? `<h3 style="padding:4px 0 8px">Zuletzt gegessen</h3>` + r.map(e => `<div class="row"><button class="g" data-a="${e.rid ? 'pickrec' : 'pickfood'}" data-id="${esc(e.fid || e.rid)}" data-g="${e.g || ''}"><b>${esc(e.n)}</b><span class="s">${e.g ? nf(e.g, 0) + ' g' : 'Rezept'}, ${nf(e.k, 0)} kcal</span></button><button class="rnd" data-a="again" data-id="${esc(e.fid || e.rid)}" aria-label="${esc(e.n)} direkt eintragen">${ic('plus')}</button></div>`).join('') : '<p class="s">Such nach einem Lebensmittel, zum Beispiel Skyr oder Vollkornbrot.</p>'); }
  const sc = n => { n = Core.norm(n); return n.startsWith(q) ? 0 : n.includes(q) ? 1 : 9; };
  const l = allFoods().map(f => [sc(f.n), f, 'pickfood']).concat(allRec().map(r => [sc(r.n) + .5, r, 'pickrec'])).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1].n.length - b[1].n.length).slice(0, 40);
  return l.length ? l.map(([, f, a]) => `<button class="row" data-a="${a}" data-id="${esc(f.id)}"><span class="g"><b>${esc(f.n)}</b><span class="s">${a === 'pickrec' ? `Rezept, ${recSum(f).k} kcal je Portion` : `${f.k} kcal, ${nf(f.p)} g Eiweiß je 100 g`}</span></span>${ic('right')}</button>`).join('') : `<div class="empty"><p>Nichts gefunden für „${esc(F.q)}“.</p><button class="b l" data-a="newfood">Als eigenes Lebensmittel anlegen</button></div>`;
}
function foodSheet() {
  openSheet('Essen eintragen', `${mealPick()}<input id="fq" type="search" data-i="fq" value="${esc(F.q || '')}" placeholder="Lebensmittel oder Rezept suchen" aria-label="Lebensmittel suchen"><div class="btns">${sample ? `<button class="b l" data-a="describe">Mahlzeit beschreiben</button>` : ''}<button class="b l" data-a="quick">Nur Kalorien</button><button class="b l" data-a="newfood">Eigenes Lebensmittel</button></div><div class="list" id="flist">${foodRows()}</div>`);
}
I.fq = (_, el) => { F.q = el.value; $('#flist').innerHTML = foodRows(); };
A.again = d => { const e = recent().find(x => (x.fid || x.rid) === d.id), un = addEntries([{ ...clone(e), id: uid('e'), meal: F.meal }]); toast(`${e.n} eingetragen`, un); };
const mkFood = (f, g) => ({ id: uid('e'), meal: F.meal, fid: f.id, n: f.n, g, ...Core.portion(f, g) });
A.pickfood = d => {
  const f = foodBy(d.id); if (!f) return toast('Dieses Lebensmittel gibt es nicht mehr.'); F.food = f; F.edit = null; const g = +d.g || f.pg || 100;
  amount(f.n, g, () => foodSheet());
};
function amount(title, g, back) {
  const f = F.food;
  openSheet(title, `${mealPick()}<form data-s="savefood" class="sb" style="padding:0"><label>Menge in Gramm<div class="step"><button type="button" class="rnd" data-a="gstep" data-n="-1" aria-label="Weniger">${ic('minus')}</button><input id="fg" name="g" data-i="fg" inputmode="decimal" value="${nf(g)}"><button type="button" class="rnd" data-a="gstep" data-n="1" aria-label="Mehr">${ic('plus')}</button></div></label>
  <div class="chips wrapc">${[...(f.pg ? [[f.pg, `1 ${f.pn} (${nf(f.pg)} g)`], [f.pg * 2, '2 ×'], [f.pg / 2, '½']] : []), [100, '100 g']].map(([v, l]) => `<button type="button" class="chip" data-a="gset" data-n="${v}">${esc(l)}</button>`).join('')}</div>
  <div class="panel" id="fout">${foutHtml(f, g)}</div><button class="b w">${F.edit ? 'Änderung speichern' : 'Eintragen'}</button></form>${F.edit ? `<button class="t" data-a="delfood" data-id="${esc(F.edit.id)}">${ic('trash')}Eintrag löschen</button>` : ''}`, { back });
}
const foutHtml = (f, g) => { const n = Core.portion(f, g || 0); return `<p><span class="big">${nf(n.k, 0)}</span> kcal</p><p class="s">${macLine(n)}</p>`; };
I.fg = (_, el) => { $('#fout').innerHTML = foutHtml(F.food, Core.num(el.value)); };
A.gset = d => { $('#fg').value = nf(+d.n); I.fg(0, $('#fg')); };
A.gstep = d => { const s = F.food.pg && F.food.pg <= 60 ? F.food.pg : 25; A.gset({ n: Math.max(s, (Core.num($('#fg').value) || 0) + d.n * s) }); };
A.savefood = f => { const g = Core.num(f.g); if (!(g > 0 && g <= 5000)) return toast('Trag eine Menge in Gramm ein.'); const e = mkFood(F.food, g);
  if (F.edit) { replaceEntry(F.edit.id, { ...e, id: F.edit.id }); closeSheet(); return toast('Eintrag geändert'); }
  const un = addEntries([e]); closeSheet(); toast(`${e.n} eingetragen`, un); };
const replaceEntry = (id, e) => { setDay(S.date, { food: day().food.map(x => x.id === id ? e : x) }); render(1); };
A.editfood = d => {
  const e = day().food.find(x => x.id === d.id); F = { date: S.date, meal: e.meal, edit: e }; const f = e.fid && foodBy(e.fid);
  if (f) { F.food = f; return amount(e.n, e.g, null); }
  if (e.rid && recBy(e.rid)) return recipePortion(recBy(e.rid), e.qty);
  quickSheet(e);
};
A.delfood = d => { const old = clone(day().food); setDay(S.date, { food: old.filter(x => x.id !== d.id) }); closeSheet(); render(1); toast('Eintrag gelöscht', () => { setDay(S.date, { food: old }); render(1); }); };
A.quick = () => { F.edit = null; quickSheet(); };
function quickSheet(e) { openSheet(e ? 'Eintrag ändern' : 'Nur Kalorien', `${mealPick()}<form data-s="savequick" class="sb" style="padding:0"><label>Was war es?<input id="qk-n" name="n" maxlength="80" value="${esc(e?.n || '')}" placeholder="z. B. Kuchen bei Oma"></label><label>Kalorien<input id="qk-k" name="k" inputmode="numeric" value="${e?.k ?? ''}" required></label><div class="f3">${[['p', 'Eiweiß g'], ['c', 'KH g'], ['f', 'Fett g']].map(([k, l]) => `<label>${l}<input id="qk-${k}" name="${k}" inputmode="decimal" value="${e?.[k] || ''}"></label>`).join('')}</div><button class="b w">${e ? 'Änderung speichern' : 'Eintragen'}</button></form>${e ? `<button class="t" data-a="delfood" data-id="${esc(e.id)}">${ic('trash')}Eintrag löschen</button>` : ''}`, { back: e ? null : foodSheet }); }
A.savequick = f => { const k = Core.num(f.k); if (!(k >= 0 && k < 10000)) return toast('Trag die Kalorien als Zahl ein.'); const e = { id: F.edit?.id || uid('e'), meal: F.meal, n: f.n.trim() || 'Schnelleintrag', k: Math.round(k), p: Core.num(f.p) || 0, c: Core.num(f.c) || 0, f: Core.num(f.f) || 0 }; if (F.edit) { replaceEntry(e.id, e); closeSheet(); return toast('Eintrag geändert'); } const un = addEntries([e]); closeSheet(); toast(`${e.n} eingetragen`, un); };
A.newfood = () => openSheet('Eigenes Lebensmittel', `<form data-s="saveown" class="sb" style="padding:0"><label>Name<input id="of-n" name="n" required maxlength="80" value="${esc(F.q || '')}"></label><p class="s">Nährwerte je 100 g, wie auf der Packung.</p><div class="f2">${[['k', 'Kalorien'], ['p', 'Eiweiß g'], ['c', 'Kohlenhydrate g'], ['f', 'Fett g']].map(([k, l]) => `<label>${l}<input id="of-${k}" name="${k}" inputmode="decimal" ${k === 'k' ? 'required' : ''}></label>`).join('')}</div><label>Übliche Portion in Gramm<input id="of-pg" name="pg" inputmode="decimal" placeholder="optional"></label><button class="b w">Speichern und eintragen</button></form>`, { back: foodSheet });
A.saveown = f => { const v = k => Core.num(f[k]) || 0; if (!f.n.trim() || !(v('k') >= 0 && v('k') <= 950) || v('p') + v('c') + v('f') > 105) return toast('Bitte prüfe die Werte je 100 g.'); const o = { id: uid('f'), n: f.n.trim(), k: Math.round(v('k')), p: v('p'), c: v('c'), f: v('f'), pn: 'Portion', pg: v('pg') || null, own: true }; Store.put('foods', o.id, o); A.pickfood({ id: o.id }); };

/* ---------- Rezepte ---------- */
const RTAGS = ['Passt heute', 'Eiweißreich', 'Schnell', 'Vegetarisch', 'Vegan', 'Frühstück', 'Meal Prep', 'Eigene'];
const recTagOk = (r, t, left) => { const n = recSum(r); return !t || (t === 'Passt heute' ? n.k <= Math.max(left.k, 0) : t === 'Eiweißreich' ? n.p >= 30 : t === 'Eigene' ? r.own : t === 'Vegetarisch' ? r.tags?.includes('Vegetarisch') || r.tags?.includes('Vegan') : t === 'Schnell' ? r.min <= 15 : r.tags?.includes(t)); };
const shop = () => D.main.shop?.list || [];
V.rezepte = () => head('Rezepte', '', seg('rec', [['rezepte', 'Rezepte'], ['einkauf', `Einkaufsliste${shop().filter(x => !x.ok).length ? ` (${shop().filter(x => !x.ok).length})` : ''}`]])) + `<main class="wrap">${S.rec === 'einkauf' ? vShop() : vRec()}</main>`;
const leftToday = () => { const t = goalT(), s = Core.sum(day(today()).food || []); return { k: t.kcal - s.k, p: t.p - s.p }; };
function recRows() { const left = leftToday(), q = Core.norm(S.rq), l = allRec().filter(r => recTagOk(r, S.rtag, left) && (!q || Core.norm(r.n).includes(q) || r.ing.some(i => Core.norm(Array.isArray(i) ? foodBy(i[0])?.n || '' : i.n).includes(q)))); if (S.rtag === 'Eiweißreich') l.sort((a, b) => recSum(b).p - recSum(a).p);
  return l.length ? l.map(r => { const n = recSum(r); return `<button class="row" data-a="recipe" data-id="${esc(r.id)}">${recipePlate(n)}<span class="g"><b>${esc(r.n)}</b><span class="s">${nf(n.k, 0)} kcal, ${n.p} g Eiweiß, ${r.min} Min.</span></span></button>`; }).join('') : `<div class="empty"><p>${S.rtag === 'Eigene' ? 'Du hast noch kein eigenes Rezept.' : S.rtag === 'Passt heute' ? 'Kein Rezept passt noch in dein Kalorienziel von heute.' : 'Kein Rezept gefunden.'}</p></div>`; }
function vRec() { return `<section><input id="rq" type="search" data-i="rq" value="${esc(S.rq)}" placeholder="Rezept oder Zutat suchen" aria-label="Rezept suchen"><div class="chips">${RTAGS.map(t => `<button class="chip" data-a="rtag" data-t="${t}" aria-pressed="${S.rtag === t}">${t}</button>`).join('')}</div><p class="s">Die Ringe zeigen, woher die Energie kommt: <b style="color:var(--pro)">Eiweiß</b>, <b style="color:light-dark(#8a5c00,#e3a92c)">Kohlenhydrate</b>, <b style="color:var(--fat)">Fett</b>.</p><div class="recgrid list" id="rlist">${recRows()}</div></section><div class="btns">${sample ? '<button class="b" data-a="airec">Rezept aus deinen Zutaten</button>' : ''}<button class="b l" data-a="newrec">${ic('plus')}Eigenes Rezept</button></div>`; }
I.rq = (_, el) => { S.rq = el.value; $('#rlist').innerHTML = recRows(); };
A.rtag = d => { S.rtag = S.rtag === d.t ? '' : d.t; render(1); };
let R = null;
A.recipe = d => { R = { r: recBy(d.id), n: recBy(d.id).serv }; drawRec(); };
const ingLine = (i, k) => { if (!Array.isArray(i)) return [`${nf(i.g * k, 0)} g`, i.n]; const f = foodBy(i[0]), g = i[1] * k, u = f?.pg ? g / f.pg : 0, st = ['Stück', 'Scheibe', 'Dose', 'Kugel', 'Block', 'Becher', 'Messlöffel', 'Esslöffel', 'Teelöffel'].includes(f?.pn) && Math.abs(u * 2 - Math.round(u * 2)) < .02 && u >= .5; return [`${nf(g, 0)} ${['milch', 'sojadrink', 'kokosmilch', 'haferdrink'].includes(i[0]) ? 'ml' : 'g'}`, `${f?.n || 'Zutat'}${st ? ` (${nf(u)} ${f.pn})` : ''}`]; };
function drawRec() {
  const { r, n } = R, s = recSum(r), k = n / r.serv, y = sheet.open ? sheet.scrollTop : 0;
  openSheet(r.n, `<div style="display:flex;gap:18px;align-items:center">${recipePlate(s, 112)}<div><p><span class="big">${nf(s.k, 0)}</span> kcal</p><p class="s">je Portion, ${r.min} Minuten</p></div></div>
  <div class="mac">${[['p', 'Eiweiß', 'pro'], ['c', 'Kohlenhydr.', 'car'], ['f', 'Fett', 'fat']].map(([q, l, c]) => `<div><span class="s">${l}</span><b>${s[q]} g</b><span class="tr"><i style="width:100%;background:var(--${c})"></i></span></div>`).join('')}</div>
  <div class="hd"><h2>Zutaten</h2><div class="step"><button class="rnd" data-a="serv" data-n="-1" aria-label="Weniger Portionen">${ic('minus')}</button><b style="min-width:92px;text-align:center">${n} ${n === 1 ? 'Portion' : 'Portionen'}</b><button class="rnd" data-a="serv" data-n="1" aria-label="Mehr Portionen">${ic('plus')}</button></div></div>
  <ul class="list">${r.ing.map(i => { const [a, b] = ingLine(i, k); return `<li style="display:flex;gap:14px;padding:10px 0"><b class="n" style="min-width:64px">${a}</b><span>${esc(b)}</span></li>`; }).join('')}</ul>
  <h2>Zubereitung</h2><ol class="ol">${r.steps.map(x => `<li><span>${esc(x)}</span></li>`).join('')}</ol>
  <div class="btns foot"><button class="b" data-a="recadd">Heute eintragen</button><button class="b l" data-a="recshop">Auf die Einkaufsliste</button></div>${r.own ? `<button class="t" data-a="delrec" data-id="${esc(r.id)}">${ic('trash')}Rezept löschen</button>` : ''}`);
  sheet.scrollTop = y;
}
A.serv = d => { R.n = Math.max(1, Math.min(12, R.n + +d.n)); drawRec(); };
A.recadd = () => { F = { date: today(), meal: nowMeal() }; recipePortion(R.r, 1, () => drawRec()); };
A.pickrec = d => recipePortion(recBy(d.id), 1, foodSheet);
function recipePortion(r, q, back) { F.rec = r; const n = recSum(r); openSheet(r.n, `${mealPick()}<form data-s="saverecp" class="sb" style="padding:0"><label>Portionen<input id="rp" name="q" data-i="rp" inputmode="decimal" value="${nf(q, 2)}"></label><div class="chips wrapc">${[.5, 1, 1.5, 2].map(v => `<button type="button" class="chip" data-a="rpset" data-n="${v}">${nf(v)}</button>`).join('')}</div><div class="panel" id="rpo"></div><button class="b w">${F.edit ? 'Änderung speichern' : 'Eintragen'}</button></form>${F.edit ? `<button class="t" data-a="delfood" data-id="${esc(F.edit.id)}">${ic('trash')}Eintrag löschen</button>` : ''}`, { back }); I.rp(0, $('#rp')); }
const recEntry = (r, q) => { const n = recSum(r); return { id: uid('e'), meal: F.meal, rid: r.id, n: r.n, qty: q, k: Math.round(n.k * q), p: Core.r1(n.p * q), c: Core.r1(n.c * q), f: Core.r1(n.f * q) }; };
I.rp = (_, el) => { const e = recEntry(F.rec, Core.num(el.value) || 0); $('#rpo').innerHTML = `<p><span class="big">${nf(e.k, 0)}</span> kcal</p><p class="s">${macLine(e)}</p>`; };
A.rpset = d => { $('#rp').value = nf(+d.n); I.rp(0, $('#rp')); };
A.saverecp = f => { const q = Core.num(f.q); if (!(q > 0 && q <= 20)) return toast('Trag die Zahl der Portionen ein.'); const e = recEntry(F.rec, q); if (F.edit) { replaceEntry(F.edit.id, { ...e, id: F.edit.id }); closeSheet(); return toast('Eintrag geändert'); } const un = addEntries([e]); closeSheet(); toast(`${e.n} eingetragen`, un); };
A.delrec = d => { const o = clone(D.recipes[d.id]); Store.put('recipes', d.id, null); closeSheet(); render(1); toast('Rezept gelöscht', () => { Store.put('recipes', d.id, o); render(1); }); };
A.recshop = () => { const old = clone(shop()), l = clone(old), k = R.n / R.r.serv; for (const i of R.r.ing) { const n = Array.isArray(i) ? foodBy(i[0])?.n.replace(/, (roh|trocken|TK|natur|Dose).*$/, '') : i.n, g = Math.round((Array.isArray(i) ? i[1] : i.g) * k), x = l.find(y => y.n === n && !y.ok); x ? x.g = (x.g || 0) + g : l.push({ id: uid('s'), n, g, ok: false }); } Store.put('main', 'shop', { list: l }); closeSheet(); render(1); toast('Zutaten stehen auf der Einkaufsliste', () => { Store.put('main', 'shop', { list: old }); render(1); }); };
function vShop() { const l = shop(); return `<section><form data-s="addshop" style="display:flex;gap:10px"><input id="sh-n" name="n" placeholder="Etwas ergänzen" aria-label="Artikel für die Einkaufsliste" maxlength="80"><button class="b" aria-label="Hinzufügen" style="padding:10px 16px">${ic('plus')}</button></form><div class="list">${[...l].sort((a, b) => a.ok - b.ok).map(x => `<button class="row" data-a="tick" data-id="${esc(x.id)}" role="checkbox" aria-checked="${!!x.ok}"><span class="ck" style="width:30px;height:30px;border-radius:8px" aria-pressed="${!!x.ok}">${ic('check')}</span><span class="g ${x.ok ? 'done' : ''}">${esc(x.n)}</span>${x.g ? `<span class="r s">${nf(x.g, 0)} g</span>` : ''}</button>`).join('') || '<div class="empty"><p>Deine Liste ist leer. Öffne ein Rezept und tippe auf „Auf die Einkaufsliste“.</p></div>'}</div>${l.some(x => x.ok) ? '<button class="b l" data-a="shopclear">Erledigtes entfernen</button>' : ''}</section>`; }
A.addshop = f => { if (!f.n.trim()) return; Store.put('main', 'shop', { list: [...clone(shop()), { id: uid('s'), n: f.n.trim(), ok: false }] }); render(1); $('#sh-n').focus(); };
A.tick = d => { Store.put('main', 'shop', { list: clone(shop()).map(x => x.id === d.id ? { ...x, ok: !x.ok } : x) }); render(1); };
A.shopclear = () => { const old = clone(shop()); Store.put('main', 'shop', { list: old.filter(x => !x.ok) }); render(1); toast('Erledigtes entfernt', () => { Store.put('main', 'shop', { list: old }); render(1); }); };

/* Eigenes Rezept */
let N = null;
A.newrec = () => { N = { n: '', serv: 2, min: 20, ing: [], steps: '' }; drawNew(); };
function drawNew() { openSheet('Eigenes Rezept', `<form data-s="saverec" class="sb" style="padding:0"><label>Name<input id="nr-n" data-i="nr" data-k="n" value="${esc(N.n)}" maxlength="80"></label><div class="f2"><label>Portionen<input id="nr-s" data-i="nr" data-k="serv" inputmode="numeric" value="${N.serv}"></label><label>Minuten<input id="nr-m" data-i="nr" data-k="min" inputmode="numeric" value="${N.min}"></label></div>
  <div class="lab">Zutaten<div class="list" style="font-weight:500">${N.ing.map((i, j) => `<div class="row"><span class="g">${esc(Array.isArray(i) ? foodBy(i[0])?.n : i.n)}</span><input id="nri-${j}" data-i="nri" data-j="${j}" inputmode="decimal" value="${nf(i[1])}" style="width:84px;text-align:center" aria-label="Gramm"> g<button type="button" class="icb" data-a="nrdel" data-j="${j}" aria-label="Zutat entfernen">${ic('trash')}</button></div>`).join('')}</div><input id="nrq" type="search" data-i="nrq" placeholder="Zutat suchen und antippen" aria-label="Zutat suchen"><div class="list" id="nrl" style="font-weight:500"></div></div>
  <label>Zubereitung, ein Schritt je Zeile<textarea id="nr-t" data-i="nr" data-k="steps">${esc(N.steps)}</textarea></label><button class="b w">Rezept speichern</button></form>`); }
I.nr = (d, el) => { N[d.k] = el.value; }; I.nri = (d, el) => { N.ing[d.j][1] = Core.num(el.value) || 0; };
I.nrq = (_, el) => { const q = Core.norm(el.value); $('#nrl').innerHTML = q ? allFoods().filter(f => Core.norm(f.n).includes(q)).slice(0, 6).map(f => `<button type="button" class="row" data-a="nradd" data-id="${esc(f.id)}"><span class="g">${esc(f.n)}</span>${ic('plus')}</button>`).join('') || '<p class="s" style="padding:10px 0">Nicht gefunden. Leg es unter Essen als eigenes Lebensmittel an.</p>' : ''; };
A.nradd = d => { N.ing.push([d.id, foodBy(d.id).pg || 100]); const y = sheet.scrollTop; drawNew(); sheet.scrollTop = y; $('#nri-' + (N.ing.length - 1)).select(); };
A.nrdel = d => { N.ing.splice(d.j, 1); drawNew(); };
A.saverec = () => { const serv = Math.round(Core.num(N.serv)), min = Math.round(Core.num(N.min)); if (!N.n.trim() || !N.ing.length || !(serv > 0)) return toast('Gib Name, Portionen und mindestens eine Zutat an.'); const r = { id: uid('r'), n: N.n.trim(), serv, min: min || 10, tags: [], own: true, ing: N.ing.map(i => i), steps: N.steps.split('\n').map(s => s.trim()).filter(Boolean) }; saveRecipe(r); };
// Zutaten werden mit Nährwerten gespeichert, damit das Rezept unabhängig von eigenen Lebensmitteln bleibt
function saveRecipe(r) { r.ing = r.ing.map(i => { if (!Array.isArray(i)) return i; const f = foodBy(i[0]); return { n: f.n, g: i[1], ...Core.portion(f, i[1]) }; }); Store.put('recipes', r.id, r); S.tab = 'rezepte'; S.rec = 'rezepte'; closeSheet(); render(); toast('Rezept gespeichert'); }
