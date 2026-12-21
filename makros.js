// Kalorienziel und Nährwertverteilung einstellen
const MACP = { auto: { n: 'Optimal für dein Ziel', d: 'geht bei Ziel- und Phasenwechsel mit', s: null }, eiweiss: { n: 'Eiweißreich', d: '35 / 35 / 30', s: { p: 35, c: 35, f: 30 } }, lowcarb: { n: 'Wenig Kohlenhydrate', d: '30 / 20 / 50', s: { p: 30, c: 20, f: 50 } }, highcarb: { n: 'Viel Kohlenhydrate', d: '20 / 55 / 25', s: { p: 20, c: 55, f: 25 } } };
const macKey = p => !p?.split ? 'auto' : Object.keys(MACP).find(k => MACP[k].s && ['p', 'c', 'f'].every(m => Math.abs(MACP[k].s[m] - p.split[m]) < .5)) || 'eigen';
const MKC = { p: 4, c: 4, f: 9 }, MACL = [['p', 'Eiweiß', 10, 60], ['c', 'Kohlenhydrate', 5, 75], ['f', 'Fett', 15, 70]];
let MX = null;
const pctOf = t => { const k = t.p * 4 + t.c * 4 + t.f * 9 || 1; return { p: t.p * 400 / k, c: t.c * 400 / k, f: t.f * 900 / k }; };
A.macros = () => { const p = prof(), t = Core.goal(p); MX = { kcal: t.kcal, s: p.split ? { ...p.split } : pctOf(t), auto: !p.split && !p.own, calc: Core.targets(p) }; drawMac(); };
function drawMac() {
  const { calc } = MX;
  openSheet('Kalorien und Makros', `<label>Kalorien am Tag<input id="mx-k" data-i="mxk" inputmode="numeric" value="${MX.kcal}"></label><p class="s" style="margin-top:-10px">Errechnet: ${nf(calc.kcal, 0)} kcal. <button class="t" style="min-height:0" data-a="mxcalc">Übernehmen</button></p>
  <button class="row panel" style="display:flex" data-a="aim"><span class="g"><b>Zielgewicht und Tempo</b><span class="s">${cyc() ? 'Läuft über deinen Zyklus' : prof().aim ? `${nf(prof().aim.kg)} kg, zurzeit ${nf(prof().kg)} kg` : 'Noch keines gesetzt'}</span></span>${ic('right')}</button>
  <div class="chips wrapc">${Object.entries(MACP).map(([k, m]) => `<button class="chip" data-a="mxpre" data-v="${k}">${m.n}</button>`).join('')}</div>
  <p class="s">${macWhy()}</p>
  <div class="mxbar" aria-hidden="true"><i id="mb-p"></i><i id="mb-c"></i><i id="mb-f"></i></div>
  ${MACL.map(([k, l, lo, hi]) => `<div class="mx"><div class="hd"><b>${l}</b><span><b class="n" id="mp-${k}"></b> <input id="mg-${k}" data-i="mxg" data-k="${k}" inputmode="numeric" aria-label="${l} in Gramm"> g</span></div><input type="range" id="mr-${k}" data-i="mxr" data-k="${k}" min="${lo}" max="${hi}" step="1" aria-label="${l} in Prozent"></div>`).join('')}
  <p class="s">Änderst du einen Wert, gleichen sich die anderen an. Zusammen sind es immer 100 %.</p><div id="mx-h"></div>${needBox()}${MACSRC}<div class="btns foot"><button class="b" data-a="mxsave">Speichern</button></div>`); paintMac();
}
function paintMac(skip) {
  const g = Core.grams(MX.kcal, MX.s), key = MX.auto ? 'auto' : macKey({ split: MX.s }), rd = { p: Math.round(MX.s.p), c: Math.round(MX.s.c) }; rd.f = 100 - rd.p - rd.c;
  for (const [k, l] of MACL) { $('#mp-' + k).textContent = rd[k] + ' %'; $('#mb-' + k).style.flexGrow = MX.s[k]; const r = $('#mr-' + k), i = $('#mg-' + k); if (skip !== 'r' + k) r.value = rd[k]; r.setAttribute('aria-valuetext', `${rd[k]} Prozent, ${g[k]} Gramm`); if (skip !== 'g' + k) i.value = g[k]; }
  sheet.querySelectorAll('[data-a=mxpre]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === key)); $('#mx-h').innerHTML = macHints(g).map(x => `<p class="s">${x}</p>`).join('');
}
// Warum diese Verteilung zum Ziel passt
function macWhy(p = prof()) {
  const t = Core.goal({ ...p, own: null, split: null }), g = m => nf(t[m] / p.kg), k = p.cyc?.t, f = sty(p).food, cut = k === 'cut' || (!k && (sty(p).goal === 'abnehmen' || (p.aim && p.aim.kg < p.kg - .5)));
  return `<b>${sty(p).n}${k ? `, ${PH[k][0]}` : ''}:</b> ${g('p')} g Eiweiß, ${g('c')} g Kohlenhydrate und ${g('f')} g Fett je Kilogramm. ${p.lowP ? 'Eiweiß bleibt wegen deiner Angaben beim allgemeinen Richtwert.' : cut ? `Im Defizit schützt viel Eiweiß die Muskeln. ${f === 'carb' ? 'Fett ist knapp gehalten, damit genug Kohlenhydrate fürs Training bleiben.' : 'Die Kohlenhydrate reichen für schwere Einheiten.'}` : f === 'carb' ? 'Kohlenhydrate sind dein wichtigster Treibstoff, darum ist Fett eher knapp und Eiweiß ausreichend.' : f === 'prot' ? 'Genug Eiweiß für den Muskelaufbau, viele Kohlenhydrate für schwere Sätze.' : 'Ausgewogen, mit genug Eiweiß und guten Fetten.'}`;
}
const MACSRC = '<details><summary>Worauf das beruht</summary><ul class="ul"><li>Muskelaufbau: Mehr als etwa 1,6 g Eiweiß je Kilogramm brachten im Schnitt keinen weiteren Zuwachs. Tonnova plant etwas Reserve ein. <a href="https://pubmed.ncbi.nlm.nih.gov/28698222/" target="_blank" rel="noopener">Morton 2018</a></li><li>Diät: mehr Eiweiß und 15 bis 30 % Fett. <a href="https://pubmed.ncbi.nlm.nih.gov/24864135" target="_blank" rel="noopener">Helms 2014</a></li><li>Ausdauer: 5 bis 7 g Kohlenhydrate je Kilogramm bei etwa einer Stunde Training am Tag, darüber mehr. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6628334/" target="_blank" rel="noopener">Vitale 2019</a></li></ul><p class="s">Eine perfekte Verteilung für alle gibt es nicht. Kalorien und Eiweiß zählen am meisten.</p></details>';
// Sachliche Hinweise bei ungewöhnlichen Werten, nichts wird gesperrt
function macHints(g) {
  const p = prof(), kg = p.kg, h = []; if (p.lowP && g.p > MX.calc.p + 5) h.push('<b>Für dich rechnet Tonnova sonst mit weniger Eiweiß.</b> Mehr davon nur, wenn deine Praxis zustimmt.'); else if (g.p / kg > 2.6) h.push(`Das sind ${nf(g.p / kg)} g Eiweiß je Kilogramm. Mehr als etwa 2 g bringen beim Muskelaufbau kaum noch etwas.`); if (g.p / kg < .8 && !p.lowP) h.push(`Mit ${nf(g.p / kg)} g Eiweiß je Kilogramm liegst du unter dem allgemeinen Richtwert von 0,8 g.`);
  if (MX.s.f < 20) h.push('Unter 20 % Fett wird es schwer, genug lebenswichtige Fettsäuren und fettlösliche Vitamine aufzunehmen.'); if (MX.s.c < 25) h.push('Mit wenig Kohlenhydraten können harte Trainings schwerer fallen. Nimmst du Medikamente gegen Diabetes, sprich vorher mit deiner Praxis.'); return h;
}
function shift(k, v) { const [, , lo, hi] = MACL.find(m => m[0] === k), o = MACL.filter(m => m[0] !== k); v = Math.max(lo, Math.min(hi, v)); v = Math.min(v, 100 - o[0][2] - o[1][2]); const rest = 100 - v, sum = MX.s[o[0][0]] + MX.s[o[1][0]] || 1; let a = rest * MX.s[o[0][0]] / sum; a = Math.max(o[0][2], Math.min(rest - o[1][2], a)); MX.s = { ...MX.s, [k]: v, [o[0][0]]: a, [o[1][0]]: rest - a }; MX.auto = false; }
I.mxr = (d, el) => { shift(d.k, +el.value); paintMac(); };
I.mxg = (d, el) => { const g = Core.num(el.value); if (!(g > 0) || !(MX.kcal > 0)) return; shift(d.k, g * MKC[d.k] / MX.kcal * 100); paintMac('g' + d.k); };
I.mxk = (_, el) => { const k = Math.round(Core.num(el.value.replace(/[.\s]/g, ''))); if (!(k > 500 && k < 9000)) return; MX.kcal = k; if (MX.auto) MX.s = pctOf(autoMac(k)); paintMac(); };
// Ausgewogen bei anderem Kalorienziel: Eiweiß bleibt, Fett bis 35 %, der Rest sind Kohlenhydrate
const autoMac = k => { const c = MX.calc, f = Math.round(Math.min(c.f, k * .35 / 9) / 5) * 5; return { p: c.p, f, c: Math.max(50, Math.round((k - c.p * 4 - f * 9) / 20) * 5) }; };
A.mxcalc = () => { MX.kcal = MX.calc.kcal; $('#mx-k').value = MX.kcal; if (MX.auto) MX.s = pctOf(MX.calc); paintMac(); };
A.mxpre = d => { MX.auto = d.v === 'auto'; MX.s = MX.auto ? pctOf(MX.kcal === MX.calc.kcal ? MX.calc : autoMac(MX.kcal)) : { ...MACP[d.v].s }; paintMac(); };
A.mxsave = () => {
  const k = Math.round(Core.num($('#mx-k').value.replace(/[.\s]/g, ''))), { calc } = MX; if (!(k >= calc.bmr && k <= 9000)) return toast(`Wähle bitte zwischen ${nf(calc.bmr, 0)} und 9.000 kcal. Darunter fehlt deinem Körper die Grundversorgung.`);
  MX.kcal = k; const old = clone(prof()), same = k === calc.kcal; saveProfile({ own: same ? null : { kcal: k, ...autoMac(k) }, split: MX.auto ? null : { ...MX.s } }); closeSheet(); render(1); toast('Neue Tagesziele gespeichert', () => { Store.put('main', 'profile', old); render(1); });
};
