// Ernährungstagebuch, Rezepte, Einkaufsliste
const MEALS = ['Frühstück', 'Mittagessen', 'Abendessen', 'Snacks'];
const nowMeal = () => { const h = new Date().getHours(); return h < 11 ? 0 : h < 15 ? 1 : h < 17 ? 3 : h < 22 ? 2 : 3; };
const macLine = n => `${Math.round(n.p)} g Eiweiß, ${Math.round(n.c)} g KH, ${Math.round(n.f)} g Fett`;
function foodSummary(s, t) {
  return `<div class="panel"><div class="eat">${kcalRing(s.k, t.kcal)}
  <div class="mac">${[['p', 'Eiweiß', 'pro'], ['c', 'Kohlenhydrate', 'car'], ['f', 'Fett', 'fat']].map(([k, l, c]) => `<div><p><span class="s">${l === 'Kohlenhydrate' ? 'Kohlenh.' : l}</span><span><b>${Math.round(s[k])}</b> / ${t[k]} g</span></p>${track(s[k], t[k], c)}</div>`).join('')}</div></div><p class="s"><b class="n" style="color:var(--ink)">${nf(s.k, 0)}</b> von ${nf(t.kcal, 0)} kcal gegessen${flexWord(S.date) ? `. ${flexWord(S.date)}` : ''}</p><button class="t" style="min-height:32px" data-a="macros">Nährwertziele ändern</button></div>`;
}
const foodSeg = () => { const n = shop().filter(x => !x.ok).length, cur = S.tab === 'essen' ? 'tag' : S.rec; return `<div class="seg" role="group">${[['tag', 'Tagebuch'], ['plan', 'Plan'], ['rezepte', 'Rezepte'], ['einkauf', `Einkauf${n ? `<i>${n}</i>` : ''}`]].map(([k, l]) => `<button data-a="fseg" data-v="${k}" aria-pressed="${cur === k}">${l}</button>`).join('')}</div>`; };
A.fseg = d => { S.pd = null; if (d.v === 'tag') S.tab = 'essen'; else { S.tab = 'rezepte'; S.rec = d.v; } render(); hash(); };
function dayStrip() {
  const w = Core.weekStart(S.date), g = goalT().kcal, C = 2 * Math.PI * 17.5;
  return `<div class="days"><button class="ar" data-a="dstep" data-n="-7" aria-label="Woche davor">${ic('left')}</button>${[...'MDMDFSS'].map((l, i) => { const d = Core.addDays(w, i), k = Core.sum(day(d).food || []).k; return `<button data-a="dgo" data-d="${d}" aria-pressed="${d === S.date}" ${d > today() ? 'disabled' : ''} aria-label="${dLong(d)}, ${nf(k, 0)} Kalorien">${l}<span>${k ? `<svg viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="17.500" fill="none" stroke="var(--acc)" stroke-width="2.500" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - Math.min(1, k / g))}"/></svg>` : ''}${+d.slice(8)}</span></button>`; }).join('')}<button class="ar" data-a="dstep" data-n="7" aria-label="Woche danach" ${Core.addDays(w, 7) > today() ? 'disabled' : ''}>${ic('right')}</button></div>`;
}
A.dgo = d => { S.date = d.d; render(1); };
V.essen = () => {
  const d = day(), f = d.food || [], s = Core.sum(f), t = dayT(S.date), prev = day(Core.addDays(S.date, -1)).food || [], per = e => e.g ? nf(e.g, 0) + ' g' : e.qty ? `${nf(e.qty)} ${e.qty === 1 ? 'Portion' : 'Portionen'}` : 'geschätzt';
  return head('Essen', '', foodSeg() + dayStrip()) +
  `<main class="wrap"><div class="two"><section><button class="find" data-a="addfood" data-date="${S.date}">${ic('search')}Was hast du gegessen?</button>${foodSummary(s, t)}${water(S.date)}</section>
  <div class="meals">${MEALS.map((m, i) => { const l = f.filter(e => e.meal === i), k = Core.sum(l); return `<section class="meal"><div class="hd"><h2>${m}</h2>${l.length ? `<span class="s n">${nf(k.k, 0)} kcal</span>` : ''}<button class="rnd" data-a="addfood" data-date="${S.date}" data-m="${i}" aria-label="${m}: Essen eintragen">${ic('plus')}</button></div><div class="list">${l.map(e => `<button class="row" data-a="editfood" data-id="${esc(e.id)}">${entryPic(e)}<span class="g"><b>${esc(e.n)}</b><span class="s">${per(e)}, ${Math.round(e.p || 0)} g Eiweiß</span></span><span class="r n">${nf(e.k, 0)}</span></button>`).join('')}${plannedRows(i)}</div></section>`; }).join('')}
  ${!f.length && prev.length ? `<button class="b l" data-a="copyday">Alles von ${Core.diffDays(S.date, today()) ? 'dem Tag davor' : 'gestern'} übernehmen</button>` : ''}</div></div></main>`;
};
const entryPic = e => e.rid && recPhoto({ id: e.rid }) ? `<img class="fi" src="${recPhoto({ id: e.rid })}" width="44" height="44" style="border-radius:14px;object-fit:cover" alt="">` : e.rid && RECPIC.has(e.rid) ? `<img class="fi" src="img/r-${e.rid}.webp" width="48" height="48" alt="" loading="lazy">` : foodPic(e.n, /^b/.test(e.fid || '') ? e.fid.slice(1) : '');
A.dstep = d => { const n = Core.addDays(S.date, +d.n); S.date = n > today() ? today() : n; render(1); };
A.copyday = () => { const prev = day(Core.addDays(S.date, -1)).food; setDay(S.date, { food: prev.map(e => ({ ...clone(e), id: uid('e') })) }); render(1); toast('Übernommen', () => { setDay(S.date, { food: [] }); render(1); }); };
let F = { date: today(), meal: 0 };
const addEntries = (list, date = F.date) => { const old = clone(day(date).food || []); setDay(date, { food: [...old, ...list] }); render(1); return () => { setDay(date, { food: old }); render(1); }; };
A.addfood = d => { F = { code: '', date: d.date || today(), meal: d.m != null ? +d.m : nowMeal(), q: '' }; foodSheet(); };
const mealPick = () => `<div class="seg meal4" role="group" aria-label="Mahlzeit">${['Frühstück', 'Mittag', 'Abend', 'Snack'].map((m, i) => `<button type="button" data-a="meal" data-m="${i}" aria-pressed="${F.meal === i}">${m}</button>`).join('')}</div>`;
A.meal = d => { F.meal = +d.m; document.querySelectorAll('#sheet [data-a=meal]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === d.m)); };
function recent() { const seen = new Set(), out = []; for (const k of Object.keys(D.days).sort().reverse().slice(0, 21)) for (const e of [...(D.days[k].food || [])].reverse()) { const id = e.fid || e.rid; if (!id || seen.has(id)) continue; seen.add(id); out.push(e); if (out.length > 11) return out; } return out; }
const POP = ['ei', 'broetchen', 'vkbrot', 'hafer', 'banane', 'apfel', 'skyr', 'joghurt', 'kaffeemilch', 'gouda', 'haehnchen', 'reisgekocht', 'nudelngekocht', 'xkartoffeln-gekocht', 'tomate', 'xwasser'];
const POPN = { vkbrot: 'Brot', kaffeemilch: 'Kaffee', haehnchen: 'Hähnchen', hafer: 'Hafer', 'xkartoffeln-gekocht': 'Kartoffeln' };
const code = f => f.code || (/^b/.test(f.id || '') ? f.id.slice(1) : '');
const perLine = f => f.pg ? `${nf(f.k * f.pg / 100, 0)} kcal je ${esc(f.pn)} (${nf(f.pg)} g)` : `${nf(f.k, 0)} kcal je 100 g`;
const resRow = f => `<div class="row"><button class="g" style="display:flex;align-items:center;gap:14px" data-a="${f.rec ? 'pickrec' : f.off ? 'pickoff' : 'pickfood'}" data-id="${esc(f.id)}">${f.rec ? entryPic({ rid: f.id, n: f.n }) : f.img ? `<img class="fi" src="${esc(f.img)}" width="44" height="44" alt="" loading="lazy">` : foodPic(f.n, code(f))}<span class="g" style="display:grid;gap:2px;flex:1"><b>${esc(f.n)}</b><span class="s">${f.rec ? `Rezept, deine Portion ${nf(recSum(f.rec).k * myQ(f.rec), 0)} kcal` : (f.brand ? esc(f.brand) + ', ' : '') + perLine(f)}</span></span></button><button class="rnd" data-a="fastadd" data-id="${esc(f.id)}" data-t="${f.rec ? 'r' : f.off ? 'o' : 'f'}" aria-label="${esc(f.n)} direkt eintragen">${ic('plus')}</button></div>`;
let offHits = [], offState = '', offQ = '';
const online = () => !!(window.TonnovaWeb || window.TonnovaNative);
function foodRows(failed) {
  const q = (F.q || '').trim();
  if (!q) { const r = recent(); return (r.length ? `<h3 style="padding:14px 0 4px">Zuletzt gegessen</h3>` + r.map(e => `<div class="row"><button class="g" style="display:flex;align-items:center;gap:14px" data-a="${e.rid ? 'pickrec' : 'pickfood'}" data-id="${esc(e.fid || e.rid)}" data-g="${e.g || ''}">${entryPic(e)}<span class="g" style="display:grid;gap:2px;flex:1"><b>${esc(e.n)}</b><span class="s">${e.g ? nf(e.g, 0) + ' g' : 'Rezept'}, ${nf(e.k, 0)} kcal</span></span></button><button class="rnd" data-a="again" data-id="${esc(e.fid || e.rid)}" aria-label="${esc(e.n)} direkt eintragen">${ic('plus')}</button></div>`).join('') : ''); }
  const res = FoodDB.search(q, Store.all('foods'), 50), fq = Core.norm(q), rec = allRec().filter(r => Core.norm(r.n).includes(fq)).slice(0, 4).map(r => ({ id: r.id, n: r.n, rec: r })), exact = res.hits.length && FoodDB.fold(res.hits[0].n).startsWith(FoodDB.fold(q));
  const l = exact ? [...res.hits.slice(0, 3), ...rec, ...res.hits.slice(3)] : [...rec, ...res.hits], brands = offQ === q ? offHits : [];
  return `${res.as ? `<p class="s" style="padding:12px 0 2px">Nichts zu „${esc(q)}“ gefunden. Treffer für „${esc(res.as.replace(/ae/g, 'ä').replace(/oe/g, 'ö').replace(/ue(?!l)/g, 'ü'))}“:</p>` : ''}${brands.length ? `<h3 style="padding:14px 0 4px">Markenprodukte</h3>${brands.map(resRow).join('')}<p class="s" style="padding:12px 0">Aus <a href="https://de.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>, von Nutzern gepflegt. Vergleiche die Werte im Zweifel mit der Packung.</p>` : ''}${l.map(resRow).join('')}${l.length ? '' : `<p style="padding:16px 0 4px">In der Liste steht nichts zu „${esc(q)}“.</p>`}
  <div class="btns" style="padding:14px 0">${online() && offQ !== q ? `<button class="b l" style="flex:1 1 100%" data-a="brands">${ic('globe')}${failed ? 'Noch einmal versuchen' : 'Markenprodukte suchen'}</button>` : ''}${(offQ === q || failed) && offState ? `<p class="s" style="flex:1 1 100%">${offState}</p>` : ''}<button class="b l" data-a="newfood">${ic('plus')}Selbst anlegen</button></div>`;
}
function foodSheet() {
  const pop = POP.map(id => foodBy(id)).filter(Boolean).slice(0, 12);
  openSheet('Was hast du gegessen?', `<input id="fq" type="search" data-i="fq" value="${esc(F.q || '')}" placeholder="${nf(FoodDB.count(), 0)} Lebensmittel durchsuchen" aria-label="Lebensmittel suchen" autocomplete="off" enterkeyhint="search">${mealPick()}
  <div id="fpop" ${F.q ? 'hidden' : ''} style="display:grid;gap:18px"><div class="fav">${pop.map(f => `<button data-a="pickfood" data-id="${esc(f.id)}">${foodPic(f.n, code(f), 48)}<span>${esc(POPN[f.id] || f.n.split(',')[0])}</span></button>`).join('')}</div><div class="btns">${online() ? `<button class="b" style="flex:1 1 100%" data-a="scan">${ic('barcode')}Barcode scannen</button>` : ''}<button class="b l" data-a="rest">Im Restaurant</button>${sample ? `<button class="b l" data-a="describe">Mahlzeit beschreiben</button>` : ''}<button class="b l" data-a="quick">Nur Kalorien</button><button class="b l" data-a="newfood">Selbst anlegen</button></div></div><div class="list" id="flist">${foodRows()}</div>`);
}
/* Markenprodukte aus Open Food Facts, nur auf Knopfdruck. Die Schnittstelle erlaubt zehn Suchen pro Minute. */
A.brands = async () => {
  const q = (F.q || '').trim(); if (!q) return; offQ = q; offHits = []; offState = 'Sucht bei Open Food Facts …'; $('#flist').innerHTML = foodRows();
  const par = new URLSearchParams({ search_terms: q, search_simple: 1, action: 'process', json: 1, page_size: 24, tagtype_0: 'countries', tag_contains_0: 'contains', tag_0: 'germany', sort_by: 'unique_scans_n', fields: 'code,product_name,product_name_de,brands,nutriments,serving_quantity,image_front_small_url' }), show = () => { if ($('#flist') && offQ === q && (F.q || '').trim() === q) $('#flist').innerHTML = foodRows(); };
  // Der Dienst ist oft überlastet und lehnt jede zweite Anfrage ab, darum bis zu vier Versuche
  for (const [n, wait] of [0, 700, 1600, 3000].entries()) {
    if (wait) await new Promise(r => setTimeout(r, wait)); if (offQ !== q) return;
    try {
      const c = new AbortController(), to = setTimeout(() => c.abort(), 9000), r = await fetch(`https://${n % 2 ? 'de' : 'world'}.openfoodfacts.org/cgi/search.pl?${par}`, { signal: c.signal, referrerPolicy: 'no-referrer' }); clearTimeout(to); if (!r.ok) throw r.status; const seen = new Set();
      offHits = ((await r.json()).products || []).map(offFood).filter(f => f && !seen.has(f.n + f.brand) && seen.add(f.n + f.brand)); offState = offHits.length ? '' : 'Dazu gibt es dort kein Produkt mit Nährwerten.'; return show();
    } catch { if (navigator.onLine === false) break; if (n === 1) { offState = 'Open Food Facts ist gerade ausgelastet, noch ein Versuch …'; show(); } }
  }
  if (offQ !== q) return; offQ = ''; offState = navigator.onLine === false ? 'Für Markenprodukte brauchst du Internet.' : 'Open Food Facts ist gerade überlastet.'; if ($('#flist') && (F.q || '').trim() === q) $('#flist').innerHTML = foodRows(q);
};
function offFood(p) {
  const m = p.nutriments || {}, g = k => { const v = Number(m[k + '_100g']); return Number.isFinite(v) && v >= 0 ? v : null; }, k = g('energy-kcal') ?? (g('energy') != null ? g('energy') / 4.184 : null), n = String(p.product_name_de || p.product_name || '').trim().slice(0, 80);
  if (!n || k == null || k > 950 || !/^\d{6,14}$/.test(p.code || '') || [g('proteins'), g('carbohydrates'), g('fat')].some(v => v == null || v > 100)) return null;
  const sv = Number(p.serving_quantity), img = /^https:\/\/images\.openfoodfacts\.org\//.test(p.image_front_small_url || '') ? p.image_front_small_url : null;
  return { id: 'o' + p.code, n, brand: String(p.brands || '').split(',')[0].trim().slice(0, 40), k: Math.round(k), p: Core.r1(g('proteins')), c: Core.r1(g('carbohydrates')), f: Core.r1(g('fat')), pn: 'Portion', pg: sv > 0 && sv <= 1000 ? Math.round(sv) : null, img, off: true };
}
const keepOff = id => { const f = offHits.find(x => x.id === id); if (!f) return null; const o = { ...f, n: f.brand && !Core.norm(f.n).includes(Core.norm(f.brand)) ? `${f.n} (${f.brand})` : f.n }; delete o.off; delete o.brand; delete o.img; if (!D.foods[id]) Store.put('foods', id, o); return id; };
A.pickoff = d => { if (keepOff(d.id)) A.pickfood({ id: d.id }); };
A.fastadd = d => {
  if (d.t === 'r') { const r = recBy(d.id), e = recEntry(r, myQ(r)), un = addEntries([e]); return toast(`${e.n} eingetragen`, un); }
  if (d.t === 'o' && !keepOff(d.id)) return; const f = foodBy(d.id); if (!f) return; const g = f.pg || 100, e = mkFood(f, g), un = addEntries([e]); toast(`${f.n}, ${nf(g)} g eingetragen`, un);
};
I.fq = (_, el) => { F.q = el.value; offState = offQ === F.q.trim() ? offState : ''; const p = $('#fpop'); if (p) { p.hidden = !!F.q.trim(); p.style.display = F.q.trim() ? 'none' : 'grid'; } $('#flist').innerHTML = foodRows(); };
A.again = d => { const e = recent().find(x => (x.fid || x.rid) === d.id), un = addEntries([{ ...clone(e), id: uid('e'), meal: F.meal }]); toast(`${e.n} eingetragen`, un); };
const mkFood = (f, g) => ({ id: uid('e'), meal: F.meal, fid: f.id, n: f.n, g, ...Core.portion(f, g) });
A.pickfood = d => {
  const f = foodBy(d.id); if (!f) return toast('Dieses Lebensmittel gibt es nicht mehr.'); F.food = f; F.edit = null; const g = +d.g || f.pg || 100;
  amount(f.n, g, () => foodSheet());
};
function amount(title, g, back) {
  const f = F.food;
  openSheet(title, `<div class="hd" style="justify-content:flex-start;gap:18px"><span class="mark" style="width:84px;height:84px;border-radius:28px;background:var(--card)">${foodPic(f.n, code(f), 64)}</span><div id="fout" style="display:grid;gap:4px">${foutHtml(f, g)}</div></div>${mealPick()}<form data-s="savefood" class="sb" style="padding:0"><label>Menge in Gramm<div class="step"><button type="button" class="rnd" data-a="gstep" data-n="-1" aria-label="Weniger">${ic('minus')}</button><input id="fg" name="g" data-i="fg" inputmode="decimal" value="${nf(g)}"><button type="button" class="rnd" data-a="gstep" data-n="1" aria-label="Mehr">${ic('plus')}</button></div></label>
  <div class="chips wrapc">${[...(f.pg ? [[f.pg, `1 ${f.pn} (${nf(f.pg)} g)`], [f.pg * 2, '2 ×'], [f.pg / 2, '½']] : []), [100, '100 g']].map(([v, l]) => `<button type="button" class="chip" data-a="gset" data-n="${v}">${esc(l)}</button>`).join('')}</div>
  <button class="b w">${F.edit ? 'Änderung speichern' : 'Eintragen'}</button></form>${F.edit ? `<button class="t" data-a="delfood" data-id="${esc(F.edit.id)}">${ic('trash')}Eintrag löschen</button>` : ''}`, { back });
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
A.saveown = f => { const v = k => Core.num(f[k]) || 0; if (!f.n.trim() || !(v('k') >= 0 && v('k') <= 950) || v('p') + v('c') + v('f') > 105) return toast('Bitte prüfe die Werte je 100 g.'); const o = { id: F.code ? 'o' + F.code : uid('f'), n: f.n.trim(), k: Math.round(v('k')), p: v('p'), c: v('c'), f: v('f'), pn: 'Portion', pg: v('pg') || null, own: true }; Store.put('foods', o.id, o); A.pickfood({ id: o.id }); };

/* ---------- Rezepte ---------- */
const RTAGS = ['Für dein Ziel', 'Passt heute', 'Eiweißreich', 'Schnell', 'Vegetarisch', 'Vegan', 'Frühstück', 'Meal Prep', 'Eigene'];
const recTagOk = (r, t, left) => { const n = recSum(r); return !t || (t === 'Für dein Ziel' ? styFood(r) : t === 'Passt heute' ? n.k * myQ(r) <= Math.max(left.k, 0) : t === 'Eiweißreich' ? n.p >= 30 : t === 'Eigene' ? r.own : t === 'Vegetarisch' ? r.tags?.includes('Vegetarisch') || r.tags?.includes('Vegan') : t === 'Schnell' ? r.min <= 15 : r.tags?.includes(t)); };
// Passt ein Rezept zum Trainingsziel? Kohlenhydrate für Ausdauer, Eiweiß für Muskeln, leicht fürs Abnehmen
const styFood = r => { const n = Meal.nutri(r, foodBy), s = sty().food, w = r.ing.reduce((a, i) => a + (Array.isArray(i) ? i[1] : i.g || 0), 0) / (r.serv || 1); return s === 'carb' ? n.c * 4 >= n.k * .5 && n.f * 9 <= n.k * .3 : s === 'prot' ? n.p * 4 >= n.k * .26 && n.p >= 15 : s === 'light' ? n.k / w <= 1.15 && n.p * 4 >= n.k * .18 : n.veg >= 150 && n.sat * 9 <= n.k * .12; };
const shop = () => D.main.shop?.list || [];
V.rezepte = () => head({ einkauf: 'Einkauf', plan: 'Ernährungsplan' }[S.rec] || 'Rezepte', '', foodSeg()) + `<main class="wrap">${S.rec === 'einkauf' ? vShop() : S.rec === 'plan' ? vMeals() : vRec()}</main>`;
const leftToday = () => { const t = dayT(), s = Core.sum(day(today()).food || []); return { k: t.kcal - s.k, p: t.p - s.p }; };
function recRows() { const left = leftToday(), q = Core.norm(S.rq), l = allRec().filter(r => recTagOk(r, S.rtag, left) && (r.ok !== false || r.own || !!q) && (!!q ? rate(r.id) >= 0 : wishOk(r)) && (!q || Core.norm(r.n).includes(q) || r.ing.some(i => Core.norm(Array.isArray(i) ? foodBy(i[0])?.n || '' : i.n).includes(q)))); if (S.rtag === 'Eiweißreich') l.sort((a, b) => recSum(b).p - recSum(a).p);
  return l.length ? l.map(r => { const n = recSum(r), q = myQ(r); return `<button class="rec" data-a="recipe" data-id="${esc(r.id)}">${dishPic(r)}<b>${esc(r.n)}</b><span class="s">${nf(n.k * q, 0)} kcal, ${nf(n.p * q, 0)} g Eiweiß</span><span class="s">${r.ok === false ? `Enthält ${esc(flagN(r.hits[0]))}` : `${r.min} Minuten`}</span></button>`; }).join('') : `<div class="empty"><p>${S.rtag === 'Eigene' ? 'Du hast noch kein eigenes Rezept.' : S.rtag === 'Passt heute' ? 'Kein Rezept passt noch in dein Kalorienziel von heute.' : 'Kein Rezept gefunden. Ändere deine Wünsche oder die Suche.'}</p></div>`; }
function vRec() { return `<section><input id="rq" type="search" data-i="rq" value="${esc(S.rq)}" placeholder="Rezept oder Zutat suchen" aria-label="Rezept suchen"><button class="find" data-a="fridge">${ic('search')}Was koche ich aus dem, was da ist?</button><div class="chips"><button class="chip" data-a="wish" aria-pressed="${rfN() > 0}">${ic('sliders')}Wünsche${rfN() ? ` (${rfN()})` : ''}</button>${RTAGS.map(t => `<button class="chip" data-a="rtag" data-t="${t}" aria-pressed="${S.rtag === t}">${t}</button>`).join('')}</div><div class="hd"><p class="s">${prof().std ? 'Mengen je Standardportion' : `Mengen passend zu deinen ${nf(goalT().kcal, 0)} kcal am Tag`}</p><button class="t" style="flex:none" data-a="recstd">${prof().std ? 'An mich anpassen' : 'Standardportion'}</button></div><div class="recs" id="rlist">${recRows()}</div></section><div class="btns">${sample ? '<button class="b" data-a="airec">Rezept aus deinen Zutaten</button>' : ''}<button class="b l" data-a="newrec">${ic('plus')}Eigenes Rezept</button>${Object.values(D.main.rate || {}).some(v => v < 0) ? '<button class="b l" data-a="hated">Ausgeblendete Rezepte</button>' : ''}</div>`; }
I.rq = (_, el) => { S.rq = el.value; $('#rlist').innerHTML = recRows(); };
A.rtag = d => { S.rtag = S.rtag === d.t ? '' : d.t; render(1); };
let R = null;
// Deine Portion: der Anteil der Mahlzeit an deinem Tagesziel, in Vierteln der Standardportion
const myQ = r => prof()?.std || !prof() ? 1 : Meal.fitQ(D.main.diet, dayT(), r, recSum(r).k, nowMeal());
A.recstd = () => { saveProfile({ std: !prof().std }); render(1); };
A.recipe = d => { const r = recBy(d.id); R = { r, q: myQ(r), q2: mateQ(r), n: mate() ? 1 : D.main.diet?.pers || 1 }; drawRec(); };
// Wassermengen und Gramm in der Zubereitung wachsen mit
const stepText = (x, k) => x.replace(/(\d+) (ml|g)\b/g, (_, n, u) => `${nf(Math.max(5, Math.round(n * k / 10) * 10), 0)} ${u}`);
const cookG = g => g < 20 ? Math.round(g) : Math.round(g / 5) * 5;
const ingLine = (i, k) => { if (!Array.isArray(i)) return [`${nf(cookG(i.g * k), 0)} g`, i.n]; const f = foodBy(i[0]), g = cookG(i[1] * k), ux = f?.pg ? i[1] * k / f.pg : 0, u = Math.round(ux * 2) / 2, st = ['Stück', 'Scheibe', 'Dose', 'Kugel', 'Block', 'Becher', 'Messlöffel', 'Esslöffel', 'Teelöffel'].includes(f?.pn) && u >= .5 && Math.abs(ux - u) <= ux * .2; return [`${nf(g, 0)} ${['milch', 'sojadrink', 'kokosmilch', 'haferdrink'].includes(i[0]) ? 'ml' : 'g'}`, `${f?.n || 'Zutat'}${st ? ` (${Math.abs(ux - u) > .04 ? 'etwa ' : ''}${nf(u)} ${f.pn})` : ''}`]; };
function drawRec() {
  const { r, q, n } = R, b = recSum(r), s = { k: b.k * q, p: Math.round(b.p * q), c: Math.round(b.c * q), f: Math.round(b.f * q) }, two = !!(mate() && R.q2), k = R.k = (two ? q + R.q2 : n * q) / r.serv, cost = recCost(r), wt = r.ing.reduce((a, i) => a + (Array.isArray(i) ? i[1] : i.g || 0), 0) / r.serv * q, y = sheet.open ? sheet.scrollTop : 0;
  openSheet(r.n, `${''}<div style="position:relative">${dishPic(r, 1).replace(/<\/div>$/, `<label class="cam">${ic('cam')}${recPhoto(r) ? 'Foto ändern' : 'Eigenes Foto'}<input type="file" accept="image/*" data-i="recfoto" data-id="${esc(r.id)}" hidden></label></div>`)}</div>
  <div class="mac" style="grid-template-columns:repeat(4,minmax(0,1fr))">${[[nf(s.k, 0), 'kcal'], [s.p + ' g', 'Eiweiß'], [s.c + ' g', 'Kohlenh.'], [s.f + ' g', 'Fett']].map(([v, l]) => `<div style="gap:1px"><b style="font-size:21px;letter-spacing:-.03em">${v}</b><span class="s">${l}</span></div>`).join('')}</div><p class="s" style="margin-top:-8px">${q === 1 ? 'Eine Standardportion' : `Deine Portion, das ${nf(q, 2)}-Fache der Standardportion`}, etwa ${nf(Math.round(wt / 10) * 10, 0)} g Zutaten. Fertig in ${r.min} Minuten.${cost != null ? ` Kostet etwa ${eur(cost * q)}.` : ''}${recPhoto(r) ? ` <button class="t" style="min-height:0" data-a="delfoto" data-id="${esc(r.id)}">Foto entfernen</button>` : ''}</p>
  <div class="chips wrapc"><button class="chip" data-a="fav" data-id="${esc(r.id)}" data-v="1" aria-pressed="${rate(r.id) > 0}">${ic('heart')}Liebling</button><button class="chip" data-a="fav" data-id="${esc(r.id)}" data-v="-1" aria-pressed="${rate(r.id) < 0}">Nicht mehr vorschlagen</button></div>${swapNote(r)}<div class="panel por"><div class="hd"><b>Portion</b><div class="step"><button class="rnd" data-a="rq" data-n="-1" aria-label="Kleinere Portion">${ic('minus')}</button><b id="rq-v">${nf(s.k, 0)} kcal</b><button class="rnd" data-a="rq" data-n="1" aria-label="Größere Portion">${ic('plus')}</button></div></div>${mate() ? '' : `<button class="t" style="min-height:36px" data-a="mate" data-r="1">Für zwei mit eigenen Zielen kochen</button>`}<div class="hd" ${two ? 'hidden' : ''}><b>Gekocht für</b><div class="step"><button class="rnd" data-a="serv" data-n="-1" aria-label="Weniger Personen">${ic('minus')}</button><b>${n} ${n === 1 ? 'Person' : 'Personen'}</b><button class="rnd" data-a="serv" data-n="1" aria-label="Mehr Personen">${ic('plus')}</button></div></div></div>${two ? platePanel(r, wt) : ''}<h2>Zutaten${two ? ' für euch beide' : n > 1 ? ` für ${n} Portionen` : ''}</h2>
  <ul class="list">${r.ing.map(i => { const [a, b] = ingLine(i, k); return `<li style="display:flex;align-items:center;gap:14px;padding:8px 0">${foodPic(b, '', 34)}<span style="flex:1">${esc(b)}</span><b class="n">${a}</b></li>`; }).join('')}</ul>
  <h2>Zubereitung</h2><ol class="ol">${r.steps.map(x => `<li><span>${esc(stepText(x, k))}</span></li>`).join('')}</ol>
  <div class="btns foot"><button class="b" data-a="recadd">Heute eintragen</button><button class="b l" data-a="recshop">Auf die Einkaufsliste</button></div>${r.own ? `<button class="t" data-a="delrec" data-id="${esc(r.id)}">${ic('trash')}Rezept löschen</button>` : ''}`, { back: R.back || null });
  sheet.scrollTop = y;
}
I.recfoto = async (d, el) => {
  const f = el.files[0]; if (!f) return; try {
    const b = await createImageBitmap(f), k = Math.min(1, 640 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    Store.put('main', 'foto-' + d.id, { d: c.toDataURL('image/jpeg', .72) }); drawRec(); render(1); toast('Foto gespeichert');
  } catch { toast('Dieses Bild lässt sich nicht öffnen. Nimm ein JPG oder PNG.'); }
};
A.delfoto = d => { const old = clone(D.main['foto-' + d.id]); Store.put('main', 'foto-' + d.id, null); drawRec(); render(1); toast('Foto entfernt', () => { Store.put('main', 'foto-' + d.id, old); render(1); }); };
A.serv = d => { R.n = Math.max(1, Math.min(12, R.n + +d.n)); drawRec(); };
A.rq = d => { R.q = Math.max(.25, Math.min(4, R.q + d.n * .25)); drawRec(); };
A.recadd = () => { F = { date: today(), meal: nowMeal() }; recipePortion(R.r, R.q, () => drawRec()); };
A.pickrec = d => { const r = recBy(d.id); recipePortion(r, myQ(r), foodSheet); };
function recipePortion(r, q, back) { F.rec = r; const n = recSum(r); openSheet(r.n, `${mealPick()}<form data-s="saverecp" class="sb" style="padding:0"><label>Portionen<input id="rp" name="q" data-i="rp" inputmode="decimal" value="${nf(q, 2)}"></label><div class="chips wrapc">${[...new Set([myQ(r), .5, 1, 1.5, 2])].map((v, i) => `<button type="button" class="chip" data-a="rpset" data-n="${v}">${i ? '' : 'Für dich '}${nf(v, 2)}</button>`).join('')}</div><div class="panel" id="rpo"></div><button class="b w">${F.edit ? 'Änderung speichern' : 'Eintragen'}</button></form>${F.edit ? `<button class="t" data-a="delfood" data-id="${esc(F.edit.id)}">${ic('trash')}Eintrag löschen</button>` : ''}`, { back }); I.rp(0, $('#rp')); }
const recEntry = (r, q) => { const n = recSum(r); return { id: uid('e'), meal: F.meal, rid: r.id, n: r.n, qty: q, k: Math.round(n.k * q), p: Core.r1(n.p * q), c: Core.r1(n.c * q), f: Core.r1(n.f * q) }; };
I.rp = (_, el) => { const e = recEntry(F.rec, Core.num(el.value) || 0); $('#rpo').innerHTML = `<p><span class="big">${nf(e.k, 0)}</span> kcal</p><p class="s">${macLine(e)}</p>`; };
A.rpset = d => { $('#rp').value = nf(+d.n); I.rp(0, $('#rp')); };
A.saverecp = f => { const q = Core.num(f.q); if (!(q > 0 && q <= 20)) return toast('Trag die Zahl der Portionen ein.'); const e = recEntry(F.rec, q); if (F.edit) { replaceEntry(F.edit.id, { ...e, id: F.edit.id }); closeSheet(); return toast('Eintrag geändert'); } const un = addEntries([e]); closeSheet(); toast(`${e.n} eingetragen`, un); };
A.delrec = d => { const o = clone(D.recipes[d.id]), ph = D.main['foto-' + d.id]; Store.put('recipes', d.id, null); if (ph) Store.put('main', 'foto-' + d.id, null); closeSheet(); render(1); toast('Rezept gelöscht', () => { Store.put('recipes', d.id, o); render(1); }); };
A.recshop = () => { const old = clone(shop()), l = clone(old), k = R.k; for (const i of R.r.ing) { const n = Array.isArray(i) ? foodBy(i[0])?.n.replace(/, (roh|trocken|TK|natur|Dose).*$/, '') : i.n, g = Math.round((Array.isArray(i) ? i[1] : i.g) * k), x = l.find(y => y.n === n && !y.ok); x ? (x.g = (x.g || 0) + g, x.z && (x.u = shopAmt(x.z, x.g))) : l.push({ id: uid('s'), n, g, ok: false, ...(Array.isArray(i) ? { z: i[0], cat: Meal.ING[i[0]]?.cat || '', u: shopAmt(i[0], g) } : {}) }); } Store.put('main', 'shop', { list: l }); closeSheet(); render(1); toast('Zutaten stehen auf der Einkaufsliste', () => { Store.put('main', 'shop', { list: old }); render(1); }); };
const shopRow = x => `<div class="row sr"><button class="g" style="display:flex;align-items:center;gap:14px" data-a="tick" data-id="${esc(x.id)}" role="checkbox" aria-checked="${!!x.ok}"><span class="ck" style="width:30px;height:30px;border-radius:9px;${x.ok ? '' : 'box-shadow:inset 0 0 0 1.5px var(--mut);background:none'}" aria-pressed="${!!x.ok}">${x.ok ? ic('check') : ''}</span><span style="flex:1" class="${x.ok ? 'done' : ''}">${esc(x.n)}</span>${x.g ? `<span class="r s">${esc(x.u || nf(x.g, 0) + ' g')}</span>` : ''}</button>${x.ok ? '' : `<button class="pt n" data-a="price" data-id="${esc(x.id)}" aria-label="Preis für ${esc(x.n)}">${itemCost(x) == null ? 'Preis?' : eur(itemCost(x))}</button>`}</div>`;
function vShop() {
  const l = shop(), open = l.filter(x => !x.ok), done = l.filter(x => x.ok), grp = Meal.AISLE.map(([k, n]) => [n, open.filter(x => (x.cat || '') === k)]).filter(g => g[1].length);
  return `<section><form data-s="addshop" style="display:flex;gap:10px"><input id="sh-n" name="n" placeholder="Etwas ergänzen" aria-label="Artikel für die Einkaufsliste" maxlength="80"><button class="b" aria-label="Hinzufügen" style="padding:10px 16px">${ic('plus')}</button></form>
  ${l.length ? '' : `<div class="empty"><p>${mplan() ? 'Deine Liste ist leer. Erstelle sie mit einem Tippen aus deinem Ernährungsplan.' : 'Deine Liste ist leer. Fülle sie aus einem Ernährungsplan oder aus einem Rezept.'}</p></div>`}
  ${shopPrice()}${grp.map(([n, g]) => `${grp.length > 1 || g[0].cat ? `<h3 style="margin:8px 0 -4px">${n}</h3>` : ''}<div class="list">${g.map(shopRow).join('')}</div>`).join('')}
  ${done.length ? `<h3 style="margin:8px 0 -4px">Im Korb</h3><div class="list">${done.map(shopRow).join('')}</div>` : ''}
  <div class="btns">${mplan() ? `<button class="b ${l.length ? 'l' : ''}" data-a="pshop">Aus dem Plan füllen</button>` : `<button class="b ${l.length ? 'l' : ''}" data-a="fseg" data-v="plan">Zum Ernährungsplan</button>`}${open.length ? '<button class="b l" data-a="shopshare">Liste teilen</button>' : ''}${done.length ? '<button class="b l" data-a="shopclear">Erledigtes entfernen</button>' : ''}${l.length ? `<button class="b l" data-a="shopreset">${ic('trash')}Liste leeren</button>` : ''}</div></section>`;
}
A.shopshare = async () => { const l = shop().filter(x => !x.ok), t = 'Einkaufsliste\n' + Meal.AISLE.map(([k, n]) => { const g = l.filter(x => (x.cat || '') === k); return g.length ? `\n${n}\n${g.map(x => `- ${x.n}${x.g ? ', ' + (x.u || nf(x.g, 0) + ' g') : ''}`).join('\n')}` : ''; }).filter(Boolean).join('\n'); try { if (navigator.share) return await navigator.share({ text: t }); await navigator.clipboard.writeText(t); toast('Liste kopiert'); } catch (e) { if (e?.name !== 'AbortError') toast('Teilen klappt hier nicht.'); } };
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
I.nrq = (_, el) => { const q = Core.norm(el.value); $('#nrl').innerHTML = q ? FoodDB.search(el.value, Store.all('foods'), 8).hits.map(f => `<button type="button" class="row" data-a="nradd" data-id="${esc(f.id)}">${foodPic(f.n, code(f), 34)}<span class="g">${esc(f.n)}</span>${ic('plus')}</button>`).join('') || '<p class="s" style="padding:10px 0">Nicht gefunden. Leg es unter Essen als eigenes Lebensmittel an.</p>' : ''; };
A.nradd = d => { N.ing.push([d.id, foodBy(d.id).pg || 100]); const y = sheet.scrollTop; drawNew(); sheet.scrollTop = y; $('#nri-' + (N.ing.length - 1)).select(); };
A.nrdel = d => { N.ing.splice(d.j, 1); drawNew(); };
A.saverec = () => { const serv = Math.round(Core.num(N.serv)), min = Math.round(Core.num(N.min)); if (!N.n.trim() || !N.ing.length || !(serv > 0)) return toast('Gib Name, Portionen und mindestens eine Zutat an.'); const r = { id: uid('r'), n: N.n.trim(), serv, min: min || 10, tags: [], own: true, ing: N.ing.map(i => i), steps: N.steps.split('\n').map(s => s.trim()).filter(Boolean) }; saveRecipe(r); };
// Zutaten werden mit Nährwerten gespeichert, damit das Rezept unabhängig von eigenen Lebensmitteln bleibt
function saveRecipe(r) { r.ing = r.ing.map(i => { if (!Array.isArray(i)) return i; const f = foodBy(i[0]); return { n: f.n, g: i[1], ...Core.portion(f, i[1]) }; }); Store.put('recipes', r.id, r); S.tab = 'rezepte'; S.rec = 'rezepte'; closeSheet(); render(); toast('Rezept gespeichert'); }
