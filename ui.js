// Hilfsfunktionen, Symbole, Zeichnungen und Diagramme
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n, d = 1) => Number(n || 0).toLocaleString('de-DE', { maximumFractionDigits: d });
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const dLong = s => Core.parse(s).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
const dShort = s => Core.parse(s).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
const dRel = s => { const n = Core.diffDays(s, Core.today()); return n === 0 ? 'Heute' : n === 1 ? 'Gestern' : n === -1 ? 'Morgen' : n > 1 && n < 7 ? `Vor ${n} Tagen` : dShort(s); };
const clone = o => JSON.parse(JSON.stringify(o));
const pct = (a, b) => b ? Math.max(0, Math.min(100, a / b * 100)) : 0;
const track = (a, b, col) => `<span class="tr"><i style="width:${pct(a, b)}%${col ? `;background:var(--${col})` : ''}"></i></span>`;

const P = {
  home: '<path d="M3 11 12 4l9 7M5.5 9.5V20h13V9.5"/>', gym: '<path d="M2 12h20M6 6v12M9 8v8M18 6v12M15 8v8"/>', food: '<path d="M7 3v7a2.5 2.5 0 0 1-5 0V3M4.5 12.5V21M18 21v-7h-3c0-6 1-10 3-11v11" transform="translate(2)"/>',
  book: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', gear: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.5-7 8-7s8 2.500 8 7"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500" stroke-width="3"/>', left: '<path d="m15 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>', down: '<path d="m5 9 7 7 7-7"/>', up: '<path d="m5 15 7-7 7 7"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 5 5"/>', drop: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

const LOGO = `<svg viewBox="118 220 788 620" aria-hidden="true"><path d="M150 372H172V334a34 34 0 0 1 76 0V372H272V260a40 40 0 0 1 92 0V372H660V260a40 40 0 0 1 92 0V372H776V334a34 34 0 0 1 76 0V372H874a32 32 0 0 1 0 64H852V474a34 34 0 0 1-76 0V436H752V548a40 40 0 0 1-92 0V436H576V776a64 64 0 0 1-128 0V436H364V548a40 40 0 0 1-92 0V436H248V474a34 34 0 0 1-76 0V436H150a32 32 0 0 1 0-64Z"/></svg>`;
const brand = `<div class="brand">${LOGO}Tonnova</div>`;

// Langhantel: jede erledigte Einheit der Woche legt eine Scheibe auf
const PLATECOL = [['#1d56b8', '#4d86e6', '#133c84'], ['#f2b100', '#ffd35c', '#b88300'], ['#0f8a57', '#3cb483', '#0a5f3b'], ['#f3f0ef', '#fff', '#bdb5b4'], ['#2a2324', '#575052', '#120d0e'], ['#1d56b8', '#4d86e6', '#133c84']];
function heroBar(done, goal) {
  const n = Math.max(goal, Math.min(done, 6)), w = 18, one = (x, i, dir) => {
    const X = dir > 0 ? x : x - w, [c, hi, lo] = PLATECOL[i % 6];
    return i < done ? `<g class="pl" style="--i:${i};--d:${dir}"><rect x="${X}" y="8" width="${w - 2}" height="104" rx="7" fill="${lo}"/><rect x="${X}" y="8" width="${w - 6}" height="104" rx="7" fill="${c}"/><rect x="${X + 2}" y="12" width="2.500" height="96" rx="1.200" fill="${hi}"/></g>`
      : `<rect x="${X + 1}" y="9" width="${w - 4}" height="102" rx="7" fill="#ffffff1c" stroke="#fff" stroke-opacity=".6" stroke-width="1.500" stroke-dasharray="4 5"/>`;
  };
  let s = '<rect x="106" y="44" width="9" height="32" rx="2" fill="#d9d5d6"/><rect x="106" y="62" width="9" height="14" rx="2" fill="#8c8486"/><rect x="245" y="44" width="9" height="32" rx="2" fill="#d9d5d6"/><rect x="245" y="62" width="9" height="14" rx="2" fill="#8c8486"/>';
  for (let i = 0; i < n; i++) s += one(104 - i * w, i, -1) + one(256 + i * w, i, 1);
  return `<div class="bar ${S.barSeen === done ? '' : 'go'}" role="img" aria-label="${done} von ${goal} Trainings diese Woche"><svg viewBox="0 0 360 120">${s}</svg></div>`;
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
  const C = 2 * Math.PI * 62, off = v => C * (1 - Math.min(1, v / goal || 0)), left = Math.round(goal - eaten), from = off(ringLast); ringLast = eaten;
  return `<div class="ring" role="img" aria-label="${nf(eaten, 0)} von ${nf(goal, 0)} Kalorien gegessen"><svg viewBox="0 0 148 148"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff7424"/><stop offset=".6" stop-color="#e2302c"/><stop offset="1" stop-color="#b4103f"/></linearGradient></defs><circle cx="74" cy="74" r="62" fill="none" stroke="var(--line)" stroke-width="15"/>${eaten > 0 ? `<circle class="p" cx="74" cy="74" r="62" fill="none" stroke="url(#rg)" stroke-width="15" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${off(eaten)}" style="--from:${from}"/>` : ''}</svg><div><b>${nf(Math.abs(left), 0)}</b><span class="s">${left >= 0 ? 'kcal übrig' : 'kcal drüber'}</span></div></div>`;
}

// Rezeptbild: eine Scheibe, deren Ringe die Energie aus Eiweiß, Kohlenhydraten und Fett zeigen
function recipePlate(n, size = 76) {
  const v = [n.p * 4, n.c * 4, n.f * 9], t = v[0] + v[1] + v[2] || 1, R = 27, C = 2 * Math.PI * R; let o = 0;
  const a = v.map((x, i) => { const l = x / t * C, s = `<circle cx="38" cy="38" r="${R}" fill="none" stroke="var(--${['pro', 'car', 'fat'][i]})" stroke-width="11" stroke-dasharray="${Math.max(0, l - 2)} ${C}" stroke-dashoffset="${-o}" transform="rotate(-90 38 38)"/>`; o += l; return s; }).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 76 76" style="flex:none" role="img" aria-label="${n.p} g Eiweiß, ${n.c} g Kohlenhydrate, ${n.f} g Fett"><circle cx="38" cy="38" r="37" fill="#2a2324"/>${a}<circle cx="38" cy="38" r="19" fill="#d9d5d6"/><circle cx="38" cy="38" r="19" fill="none" stroke="#8c8486" stroke-width="1.500"/><circle cx="38" cy="38" r="6" fill="#2a2324"/></svg>`;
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
  ${avg ? pts.map(p => `<circle cx="${X(p)}" cy="${Y(p.y)}" r="3" fill="var(--mut)" opacity=".55"/>`).join('') : ''}<path d="${path(main)}" fill="none" stroke="var(--m3)" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/>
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
  sheet.innerHTML = `<div class="sh">${back ? `<button class="icb" data-a="sheetback" aria-label="Zurück" style="margin-left:-12px">${ic('left')}</button>` : ''}<h2>${esc(title)}</h2><button class="icb" data-a="sheetclose" aria-label="Schließen">${ic('x')}</button></div><div class="sb">${body}</div>`;
  if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; drawCharts();
}
const closeSheet = () => { if (sheet.open) sheet.close(); };
sheet.addEventListener('close', () => { if (sheet.open) return; document.body.append(TOAST); sheet.innerHTML = ''; });
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
