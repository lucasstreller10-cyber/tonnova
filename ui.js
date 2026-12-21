// Hilfsfunktionen, Symbole, Zeichnungen und Diagramme
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n, d = 1) => Number(n || 0).toLocaleString('de-DE', { maximumFractionDigits: d });
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const dLong = s => Core.parse(s).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
const dShort = s => Core.parse(s).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
const dRel = s => { const n = Core.diffDays(s, Core.today()); return n === 0 ? 'Heute' : n === 1 ? 'Gestern' : n === -1 ? 'Morgen' : n > 1 && n < 7 ? `Vor ${n} Tagen` : dShort(s); };
const clone = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o));
const pct = (a, b) => b ? Math.max(0, Math.min(100, a / b * 100)) : 0;
const track = (a, b, col) => `<span class="tr"><i style="width:${pct(a, b)}%${col ? `;background:var(--${col})` : ''}"></i></span>`;

const P = {
  home: '<circle cx="12" cy="12" r="9"/><path d="M3.900 9.200h16.200M12 9.200V21"/>', gym: '<path d="M2 12h2.500M19.500 12H22M8 12h8M4.500 9v6M8 6.500v11M16 6.500v11M19.500 9v6"/>', food: '<path d="M3 11.500h18c0 5-3.800 8.500-9 8.500s-9-3.500-9-8.500zM9.500 3.500c-1.200 1.500 1.200 2.800 0 4.300M14.500 3.500c-1.200 1.500 1.200 2.800 0 4.300"/>',
  chart: '<path d="M3 17l5.500-5.500 4 4L21 7M15.500 7H21v5.500"/>', gear: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>', play: '<path d="M8 5.500v13l11-6.500z"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', left: '<path d="m15 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>', down: '<path d="m5 9 7 7 7-7"/>', up: '<path d="m5 15 7-7 7 7"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 5 5"/>', drop: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>', swap: '<path d="M7.500 4 3.500 8l4 4M3.500 8H17M16.500 12l4 4-4 4M20.500 16H7"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.800v.1"/>',
  moon: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4 7 7 0 0 0 20 14.500z"/>', step: '<path d="M7.500 13.500C5.500 12 5 8.500 5.500 6S7.300 3 8.500 3.200s2.200 2 2 4.600-1 5.200-3 5.700zM6.800 16.200l3-.500c.3 1.800-.2 3.300-1.300 3.300s-1.700-1.200-1.700-2.800zM16.500 16.500c2-1.500 2.500-5 2-7.500S16.700 6 15.500 6.200s-2.200 2-2 4.600 1 5.200 3 5.700zM17.200 19.200l-3-.500c-.3 1.800.2 3.300 1.300 3.300s1.700-1.200 1.700-2.800z"/>', scale: '<rect x="3.500" y="4" width="17" height="16" rx="4.500"/><path d="M8 10.500a5 5 0 0 1 8 0M12 12.500l1.600-3"/>',
  heart: '<path d="M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7.300 4.200 4.200 0 0 1 20 9.200C20 15 12 20 12 20z"/>', sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', barcode: '<path d="M4 6v12M7.500 6v12M11 6v12M13.500 6v12M17 6v12M20 6v12"/>',
  flex: '<circle cx="15.500" cy="4.500" r="2"/><path d="M4 20h6l3.500-5.500L10 11l5-2.500 5 1.500M13.500 14.500 19 20M10 11 5 9.500"/>', pause: '<path d="M8 5v14M16 5v14"/>', sound: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>',
  cam: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

// Das Zeichen: eine Scheibe, durch ein T in drei Felder geteilt (Training, Essen, Bewegung)
function discPaths(g, q) {
  const h = y => Math.sqrt(25600 - (y - 160) ** 2), f = n => +n.toFixed(1), t = 122 - g / 2, b = 122 + g / 2, x = 160 - g / 2, a = 160 - h(t), c = 160 - h(b), cx = x - q;
  return [`M${f(160 - h(t - q))} ${f(t - q)}A160 160 0 0 1 ${f(160 + h(t - q))} ${f(t - q)}Q${f(320 - a)} ${t} ${f(320 - a - q)} ${t}H${f(a + q)}Q${f(a)} ${t} ${f(160 - h(t - q))} ${f(t - q)}Z`,
    `M${f(c + q)} ${b}H${f(cx)}Q${x} ${b} ${x} ${f(b + q)}V${f(160 + h(x) - q)}Q${x} ${f(160 + h(x))} ${f(cx)} ${f(160 + h(cx))}A160 160 0 0 1 ${f(160 - h(b + q))} ${f(b + q)}Q${f(c)} ${b} ${f(c + q)} ${b}Z`];
}
const MIRROR = 'matrix(-1 0 0 1 320 0)', LOGO = (() => { const [t, l] = discPaths(30, 16); return `<svg viewBox="0 0 320 320" aria-hidden="true"><path d="${t}"/><path d="${l}"/><path d="${l}" transform="${MIRROR}"/></svg>`; })();
const brand = `<div class="brand">${LOGO}Tonnova</div>`;
// Tagesscheibe: parts = [Training, Essen, Schritte], jeweils { p: 0..1, label, value, em, note, a: Aktion }
function dayDisc(parts, still) {
  const [t, l] = discPaths(12, 20), top = [0, 128, 128], end = [116, 320, 320];
  return `<div class="disc ${still ? '' : 'go'}"><svg viewBox="0 0 320 320" aria-hidden="true"><defs><clipPath id="dc0"><path d="${t}"/></clipPath><clipPath id="dc1"><path d="${l}"/></clipPath><clipPath id="dc2"><path d="${l}" transform="${MIRROR}"/></clipPath></defs>
  ${parts.map((x, i) => { const p = Math.max(0, Math.min(1, x.p || 0)), h = (end[i] - top[i]) * p; return `<g clip-path="url(#dc${i})"><rect class="bg" width="320" height="320"/>${p ? `<rect class="lv" style="--i:${i}" x="0" width="320" y="${(end[i] - h).toFixed(1)}" height="${(h + 1).toFixed(1)}"/>` : ''}</g>`; }).join('')}</svg>
  ${parts.map((x, i) => x.a ? `<button class="d${i}" data-a="${x.a}" ${x.v ? `data-v="${x.v}"` : ''} aria-label="${x.label}: ${x.value} ${x.note || ''}">${x.i ? ic(x.i) : ''}<small>${x.label}</small><b class="${x.em ? 'em' : ''}">${x.value}</b>${x.note ? `<small>${x.note}</small>` : ''}</button>` : '').join('')}</div>`;
}

const PL = { 25: ['#c4202e', '#8a1621', 15, 84], 20: ['#1d56b8', '#133c84', 14, 84], 15: ['#f2b100', '#b88300', 13, 84], 10: ['#0f8a57', '#0a5f3b', 12, 84], 5: ['#f3f0ef', '#a79e9d', 10, 54], 2.5: ['#c4202e', '#8a1621', 8, 42], 1.25: ['#a9a4a6', '#77706f', 7, 34] };
function plateView(total, bar) {
  const p = Core.plates(total, bar);
  if (p.under) return `<div class="load"><small>Die Stange allein wiegt ${nf(bar)} kg.</small></div>`;
  let x = 26, s = '';
  for (const k of p.list) { const [c, d, w, h] = PL[k]; s += `<rect x="${x}" y="${45 - h / 2}" width="${w}" height="${h}" rx="3" fill="${c}" stroke="${d}" stroke-width="1.500"/>`; x += w + 2; }
  return `<div class="load"><svg width="150" height="60" viewBox="0 0 150 90" aria-hidden="true"><rect y="41" width="150" height="8" rx="2" fill="#a9a4a6"/><rect x="16" y="29" width="8" height="32" rx="2" fill="#77706f"/>${s}</svg><span class="s">${p.list.length ? `Je Seite <b style="color:var(--ink)">${p.list.map(v => nf(v, 2)).join(' + ')}</b>` : 'Nur die Stange'}${p.rest ? `<br>${nf(p.rest)} kg gehen mit Standardscheiben nicht auf` : ''}</span></div>`;
}

// Kalorienring mit weichem Übergang vom letzten Stand
let ringLast = 0;
function kcalRing(eaten, goal) {
  const C = 2 * Math.PI * 64, off = v => C * (1 - Math.min(1, v / goal || 0)), left = Math.round(goal - eaten), from = off(ringLast); ringLast = eaten;
  return `<div class="ring" role="img" aria-label="${nf(eaten, 0)} von ${nf(goal, 0)} Kalorien gegessen"><svg viewBox="0 0 146 146"><circle cx="73" cy="73" r="64" fill="none" stroke="var(--soft)" stroke-width="14"/>${eaten > 0 ? `<circle class="p" cx="73" cy="73" r="64" fill="none" stroke="var(--acc)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${off(eaten)}" style="--from:${from}"/>` : ''}</svg><div><b>${nf(Math.abs(left), 0)}</b><span class="s">${left >= 0 ? 'kcal übrig' : 'kcal drüber'}</span></div></div>`;
}

// Rezeptbild: eigenes Foto, fertiges Bild oder ein Teller mit den Hauptzutaten
const RECPIC = new Map(RECIPES.map(r => [r.id, r.pic || r.id]));
const recPhoto = r => D.main['foto-' + r.id]?.d;
function dishPic(r, big) {
  const ph = recPhoto(r), cls = `dish ${big ? 'gross' : ''} ${ph ? 'ph' : ''}`;
  if (ph) return `<div class="${cls}"><img src="${ph}" alt=""></div>`;
  if (RECPIC.has(r.id)) return `<div class="${cls}"><img src="img/r-${RECPIC.get(r.id)}.webp" width="400" height="400" alt="" loading="lazy" decoding="async"></div>`;
  const k = []; for (const i of [...r.ing].sort((a, b) => (b.g || b[1] || 0) - (a.g || a[1] || 0))) { const n = Array.isArray(i) ? foodBy(i[0])?.n : i.n, p = n && FOODIMG(n); if (p && !['salz', 'oel', 'wasser', 'teller'].includes(p) && !k.includes(p)) k.push(p); if (k.length > 3) break; }
  const at = [[[50, 50]], [[35, 42], [65, 58]], [[34, 38], [67, 42], [50, 69]], [[34, 34], [67, 36], [35, 67], [67, 66]]][Math.max(0, k.length - 1)];
  return `<div class="${cls}"><div class="own" ${big ? 'style="width:auto;height:88%"' : ''}>${k.map((p, i) => `<img src="img/${p}.webp" style="left:${at[i][0]}%;top:${at[i][1]}%" alt="">`).join('')}</div></div>`;
}

// Muskelkarte, vorn und hinten
const BODY = 'M0 26 L6 27 C7 33 12 36 20 38 C30 41 33 48 34 58 C36 70 37 78 37 86 C39 98 40 108 40 118 C41 124 39 130 36 131 C33 130 33 124 34 118 C31 106 28 96 27 84 L24 66 C22 82 20 94 22 108 C27 124 26 146 21 164 C24 180 22 200 17 220 L23 230 C20 234 10 233 8 230 L9 218 C5 200 5 184 7 168 C4 152 2 138 1 126 L0 126 Z';
const FRONT = { schulter: 'M20 39 C29 41 33 47 33.500 57 C28 58 25 54 22 49 Z', brust: 'M1 45 C8 41 16 41 21 50 C23 58 18 65 9 66 C5 66 2 65 1 63 Z', bizeps: 'M25 59 C30 59 34 59 34.500 61 C36 70 36 76 34.500 82 C30 83 28 80 27 76 Z', bauch: 'M1 68 L9 69 C15 68 19 66 20.500 62 C20 78 18 90 20 104 L10 112 L1 121 Z', quad: 'M3 126 C8 119 15 113 21 111 C25 128 24 146 19 163 L9 164 C6 150 3 138 3 126 Z' };
const BACK = { ruecken: 'M1 30 L6 32 C9 37 14 40 20 41 C23 47 24 54 23 62 C22 76 17 88 10 97 L11 105 L1 107 Z', schulter: 'M21 40 C29 41 33 47 33.500 57 C29 58 26 55 24 50 Z', trizeps: 'M25 59 C30 59 34 59 34.500 61 C36 70 36 76 34.500 82 C30 83 28 80 27 76 Z', glutes: 'M1 110 C8 106 17 105 21 109 C25 119 24 128 20 133 C13 137 5 136 1 131 Z', hams: 'M3 138 C9 140 17 138 23 134 C24 146 22 156 19 165 L9 166 C6 156 4 146 3 138 Z', waden: 'M8 172 C12 167 19 167 21 172 C23 186 21 198 17 208 L10 208 C7 196 6 182 8 172 Z' };
const mLevel = n => n <= 0 ? 0 : n < 5 ? 1 : n < 10 ? 2 : n <= 20 ? 3 : 4;
function bodyMap(sets) {
  const fig = (parts, label) => { const half = `<path d="${BODY}" fill="var(--line)"/>` + Object.entries(parts).map(([m, d]) => `<path d="${d}" fill="var(--m${mLevel(sets[m] || 0)})" stroke="var(--bg)" stroke-width="1"><title>${MUSCLES[m]}: ${nf(sets[m] || 0)} Sätze</title></path>`).join('');
    return `<div><svg viewBox="-46 0 92 238" role="img" aria-label="Trainierte Muskeln, ${label}"><ellipse cx="0" cy="14" rx="10.500" ry="13" fill="var(--line)"/><g>${half}</g><g transform="scale(-1 1)">${half}</g></svg><p class="s" style="text-align:center">${label}</p></div>`; };
  return `<div class="map">${fig(FRONT, 'Vorn')}${fig(BACK, 'Hinten')}</div>`;
}

// Diagramme: Aufrufe werden gesammelt und nach dem Einsetzen gezeichnet
let charts = [];
const chart = (id, fn, h = 190) => { charts.push([id, fn, h]); return `<div class="ch" id="${id}" style="min-height:${h}px"></div>`; };
const ro = new ResizeObserver(es => { for (const e of es) e.target._d?.(); });
function drawCharts() {
  for (const [id, fn, h] of charts) { const el = document.getElementById(id); if (!el) continue; let last = 0; el._d = () => { const w = el.clientWidth; if (w && w !== last) { last = w; fn(el, w, h); } }; el._d(); ro.observe(el); }
  charts = [];
}
function niceTicks(lo, hi, n = 3) {
  const span = hi - lo || 1, raw = span / n, mag = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 2.5, 5, 10].map(k => k * mag).find(k => k >= raw) || raw, a = Math.floor(lo / st + 1e-9) * st, out = [];
  for (let v = a; v < hi + st * .999; v += st) out.push(Math.round(v * 1000) / 1000);
  return out;
}
function tip(el, x, html) { let t = $('.tt', el); if (!html) return t?.remove(); if (!t) { t = document.createElement('div'); t.className = 'tt'; el.append(t); } t.innerHTML = html; const w = t.offsetWidth / 2; t.style.left = Math.max(w, Math.min(el.clientWidth - w, x)) + 'px'; }

const lineChart = (pts, { unit = 'kg', avg = null, d = 1 } = {}) => (el, W, H) => {
  const ys = pts.map(p => p.y).concat(avg || []), t = niceTicks(Math.min(...ys), Math.max(...ys)), lo = t[0], hi = t[t.length - 1], L = 46, B = 26, T = 34, x0 = Core.parse(pts[0].date), xr = Math.max(1, Core.parse(pts.at(-1).date) - x0);
  const X = p => L + (W - L - 12) * (pts.length < 2 ? .5 : (Core.parse(p.date) - x0) / xr), Y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo || 1));
  const path = a => a.map((v, i) => `${i ? 'L' : 'M'}${X(pts[i]).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  const main = avg || pts.map(p => p.y), e = pts.at(-1);
  el.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}">${t.map(v => `<path d="M${L} ${Y(v)}H${W}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${nf(v)}</text>`).join('')}
  ${avg ? pts.map(p => `<circle cx="${X(p)}" cy="${Y(p.y)}" r="3" fill="var(--mut)" opacity=".55"/>`).join('') : ''}<path d="${path(main)}L${X(e).toFixed(1)} ${H - B}L${X(pts[0]).toFixed(1)} ${H - B}Z" fill="var(--accbg)" opacity=".7"/><path d="${path(main)}" fill="none" stroke="var(--m3)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  <circle cx="${X(e)}" cy="${Y(main.at(-1))}" r="5" fill="var(--m3)" stroke="var(--bg)" stroke-width="2"/><g class="cur"></g><text x="${L}" y="${H - 5}">${dShort(pts[0].date)}</text>${pts.length > 1 ? `<text x="${W}" y="${H - 5}" text-anchor="end">${dShort(e.date)}</text>` : ''}</svg>`;
  const mv = ev => { const x = ev.clientX - el.getBoundingClientRect().left; let i = 0; pts.forEach((p, j) => { if (Math.abs(X(p) - x) < Math.abs(X(pts[i]) - x)) i = j; }); const p = pts[i];
    $('.cur', el).innerHTML = `<path d="M${X(p)} ${T - 6}V${H - B}" stroke="var(--mut)"/><circle cx="${X(p)}" cy="${Y(main[i])}" r="5" fill="var(--ink)" stroke="var(--bg)" stroke-width="2"/>`;
    tip(el, X(p), `${nf(p.y, d)} ${unit}${p.t ? ` (${esc(p.t)})` : ''}, ${dShort(p.date)}`); };
  el.onpointermove = el.onpointerdown = mv; el.onpointerleave = () => { $('.cur', el).innerHTML = ''; tip(el); };
};
const barChart = (items, { unit = '', target = 0, col = 'm3', d = 0, fmt = v => nf(v, d) } = {}) => (el, W, H) => {
  const t = niceTicks(0, Math.max(target, ...items.map(i => i.y), 1)), hi = t.at(-1), L = 46, B = 26, T = 34, bw = (W - L) / items.length, Y = v => T + (H - T - B) * (1 - v / hi), g = Math.min(8, Math.max(2, bw * .25));
  const every = Math.ceil(items.length / Math.max(2, Math.floor((W - L) / 58)));
  el.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}">${t.map(v => `<path d="M${L} ${Y(v)}H${W}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join('')}
  ${items.map((it, i) => { const x = L + i * bw + g / 2, h = H - B - Y(it.y), w = bw - g, r = Math.min(4, w / 2, h); return `${it.y > 0 ? `<path d="M${x} ${H - B}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z" fill="var(--${col})"/>` : ''}${i % every === 0 ? `<text x="${x + w / 2}" y="${H - 5}" text-anchor="middle">${esc(it.l)}</text>` : ''}`; }).join('')}
  ${target ? `<path d="M${L} ${Y(target)}H${W}" stroke="var(--ink)" stroke-width="1.500" stroke-dasharray="5 4"/>` : ''}</svg>`;
  const mv = ev => { const i = Math.floor((ev.clientX - el.getBoundingClientRect().left - L) / bw), it = items[i]; it ? tip(el, L + (i + .5) * bw, `${fmt(it.y)} ${unit}, ${esc(it.t || it.l)}`) : tip(el); };
  el.onpointermove = el.onpointerdown = mv; el.onpointerleave = () => tip(el);
};
const spark = v => { if (v.length < 2) return ''; const lo = Math.min(...v), r = Math.max(...v) - lo || 1; return `<svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="${v.map((y, i) => `${i ? 'L' : 'M'}${(i / (v.length - 1) * 100).toFixed(1)} ${(27 - (y - lo) / r * 24).toFixed(1)}`).join('')}" fill="none" stroke="var(--acc)" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`; };
const asTable = (head, rows) => `<details><summary>Als Tabelle</summary><table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></details>`;

// Meldungen und Blätter
const TOAST = $('#toast'), sheet = $('#sheet');
function toast(msg, act, label = 'Rückgängig') {
  const d = document.createElement('div'); d.innerHTML = `<span>${esc(msg)}</span>${act ? `<button>${label}</button>` : ''}`;
  if (act) $('button', d).onclick = () => { act(); d.remove(); };
  const box = sheet.open ? sheet : document.body; if (TOAST.parentNode !== box) box.append(TOAST);
  TOAST.replaceChildren(d); setTimeout(() => d.remove(), act ? 6000 : 3200);
}
let sheetBack = null;
function openSheet(title, body, { back = null } = {}) {
  sheetBack = back; document.body.append(TOAST);
  sheet.innerHTML = `<div class="sh">${back ? `<button class="icb" data-a="sheetback" aria-label="Zurück" style="margin-left:-12px">${ic('left')}</button>` : ''}<h2 tabindex="-1" autofocus>${esc(title)}</h2><button class="icb" data-a="sheetclose" aria-label="Schließen">${ic('x')}</button></div><div class="sb">${body}</div>`;
  if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; drawCharts();
}
const closeSheet = () => { if (sheet.open) sheet.close(); };
sheet.addEventListener('close', () => { if (sheet.open) return; document.body.append(TOAST); sheet.innerHTML = ''; });
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
