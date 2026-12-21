// Uhr-Abgleich: nur Schritte und Schlaf, nur lesend
let mcp = null;
const Watch = { state: 'aus', msg: '', busy: false, last: Store.ls.get('eisenzeit:uhr') || 0 };
const WSERVER = 'athletedata', WLINK = 'https://www.athletedata.health/dashboard/';

async function watchCall(tool, input) {
  try { return await mcp.callTool(WSERVER, tool, input, { cache: { refresh: true } }); }
  catch (e) { if (!e?.retryable) throw e; await new Promise(r => setTimeout(r, Math.min(e.retryAfterMs || 1500, 15000) + Math.random() * 500)); return mcp.callTool(WSERVER, tool, input, { cache: { refresh: true } }); }
}
const watchErr = c => ({ needs_reauth: 'Die Anmeldung bei athletedata ist abgelaufen. Verbinde den Connector in den Einstellungen von Claude neu.', server_not_connected: 'athletedata ist in Claude nicht verbunden. Prüfe das in den Einstellungen unter Connectors.', selection_required: 'Du hast mehrere athletedata-Verbindungen. Wähle in Claude eine davon aus.', approval_required: 'Ohne deine Erlaubnis liest die App nichts aus der Uhr. Du kannst sie jederzeit erteilen.', not_in_manifest: 'Der Zugriff auf athletedata ist für diese App ausgeschaltet.', blocked_by_policy: 'athletedata ist in dieser Ansicht nicht erlaubt.', rate_limited: 'Zu viele Abfragen. Versuch es in ein paar Minuten noch einmal.' }[c] || 'athletedata antwortet gerade nicht. Versuch es später noch einmal.');

// Datenquellen, die erste verfügbare gewinnt. Jede liefert Blöcke für Core.parseWatch.
// "geraet" ist der Anschluss für eine spätere native App (Apple Health, Health Connect):
// window.TonnovaNative.readHealth(14, fragen) → [{ date: '2026-12-20', steps: 9123, asleep_min: 432 }, …]
const SOURCES = [
  { id: 'geraet', ok: () => typeof window.TonnovaNative?.readHealth === 'function', get info() { return `Schritte und Schlaf kommen direkt aus ${window.TonnovaNative.healthName || 'der Gesundheits-App'}. Andere Werte liest die App nicht.`; },
    read: async ask => [await window.TonnovaNative.readHealth(14, ask)], err: c => c === 'fehlt' ? 'Auf diesem Handy fehlt die Gesundheits-App. Unter Android heißt sie Health Connect und kommt aus dem Play Store.' : 'Die Gesundheits-App hat den Zugriff nicht erlaubt. Prüfe die Berechtigung in den Einstellungen deines Handys.' },
  { id: 'athletedata', ok: () => !!mcp, info: 'Schritte und Schlaf kommen über athletedata, zum Beispiel von Apple Watch, Garmin, WHOOP oder Oura. Andere Werte liest die App nicht.',
    read: async () => { const res = []; for (const t of ['get_daily_metrics', 'get_sleep']) res.push(await watchCall(t, { days: 14 })); return res.flatMap(x => [x?.structuredContent, ...(x?.content || []).map(c => c.text)]).filter(Boolean); }, err: watchErr }
];
const source = () => SOURCES.find(s => s.ok());

async function syncWatch(manual) {
  const from = source();
  if (!from || Watch.busy || Store.mode === 'demo' || !Store.ready() || !prof()) return;
  if (!manual && (!prof().watch || Date.now() - Watch.last < 20 * 6e4)) return;
  Watch.busy = true; Watch.msg = ''; if (manual) watchDraw();
  try {
    const r = Core.parseWatch(await from.read(manual), today());
    if (Store.mode === 'demo') return;
    if (!prof().watch) saveProfile({ watch: true });
    if (r.setup) { Watch.state = 'einrichten'; Watch.need = r.setup; }
    else if (!Object.keys(r.days).length) { Watch.state = 'leer'; }
    else {
      let n = 0; for (const [d, v] of Object.entries(r.days)) { const p = Core.mergeWatch(day(d), v); if (p) Store.put('days', d, { ...clone(day(d)), ...p }, 200 + 60 * n++); }
      Watch.state = 'an'; Watch.last = Date.now(); Store.ls.set('eisenzeit:uhr', Watch.last); if (manual) toast(n ? `${n} ${n === 1 ? 'Tag' : 'Tage'} von der Uhr übernommen` : 'Alles aktuell');
    }
  } catch (e) {
    const t = String(e?.message || '') + JSON.stringify(e?.result || ''); const s = Core.parseWatch([t], today()).setup;
    if (s) { Watch.state = 'einrichten'; Watch.need = s; } else { Watch.state = 'fehler'; Watch.msg = from.err(e?.code); }
  } finally { Watch.busy = false; watchDraw(); }
}
function watchDraw() {
  const b = $('#watchbox');
  if (b) { // offenes Formular: leere Felder mit den neuen Uhrwerten füllen, Getipptes bleibt
    b.innerHTML = watchHtml(); const x = day($('#h-date').value), h = $('#h-h'), m = $('#h-m'), s = $('#h-s');
    if (x.sleep && !h.value && !m.value) { h.value = Math.floor(x.sleep / 60); m.value = x.sleep % 60; } if (x.steps != null && !s.value) s.value = x.steps;
  }
  if (sheet.open || !$('#over').hidden) S.stale = true; else if (!document.activeElement?.matches('input,textarea,select') && booted && prof()) render(1);
}
const watchTime = () => { const m = Math.round((Date.now() - Watch.last) / 6e4); return m < 1 ? 'gerade eben' : m < 60 ? `vor ${m} Minuten` : m < 1440 ? `vor ${Math.round(m / 60)} Stunden` : dRel(Core.iso(new Date(Watch.last))); };
function watchHtml() {
  if (Store.mode === 'demo') return ''; const from = source(); if (!from) return '';
  const on = prof().watch, btn = l => `<button type="button" class="b" data-a="watchsync" ${Watch.busy ? 'disabled' : ''}>${Watch.busy ? 'Wird geprüft …' : l}</button>`, off = on ? `<button type="button" class="t" data-a="watchoff">Abgleich ausschalten</button>` : '';
  if (Watch.state === 'einrichten') return `<div class="panel"><h3>Noch ${Watch.need.app && Watch.need.plan ? 'zwei Schritte' : 'ein Schritt'} bei athletedata</h3><ol class="ol">${Watch.need.app ? `<li><span><a href="${WLINK}integrations" target="_blank" rel="noopener">Uhr oder App verbinden</a>, das ist kostenlos.</span></li>` : ''}${Watch.need.plan ? `<li><span><a href="${WLINK}billing" target="_blank" rel="noopener">Tarif oder Testwoche starten</a>. Danach kostet athletedata Geld.</span></li>` : ''}</ol>${btn('Erneut prüfen')}${off}</div>`;
  if (Watch.state === 'fehler') return `<div class="panel"><h3>Abgleich nicht möglich</h3><p>${esc(Watch.msg)}</p>${btn('Erneut versuchen')}${off}</div>`;
  if (Watch.state === 'leer') return `<div class="panel"><h3>Noch keine Werte von der Uhr</h3><p>Für die letzten 14 Tage kamen keine Schritte und kein Schlaf an. ${from.id === 'geraet' ? 'Falls du den Zugriff abgelehnt hast, erlaube ihn in den Einstellungen deines Handys unter Health.' : 'Nach dem Verbinden kann das etwas dauern.'}</p>${btn('Erneut prüfen')}${off}</div>`;
  if (on) return `<div class="panel"><div class="hd"><h3>Uhr verbunden</h3>${btn('Abgleichen')}</div><p class="s">${Watch.last ? `Zuletzt ${watchTime()}. ` : ''}Passiert automatisch, wenn du die App öffnest. Eigene Einträge bleiben unverändert.</p>${off}</div>`;
  return `<div class="panel"><h3>Von der Uhr übernehmen</h3><p class="s">${from.info}</p>${btn('Uhr verbinden')}</div>`;
}
A.watchsync = () => syncWatch(true);
A.watchoff = () => { saveProfile({ watch: false }); Watch.state = 'aus'; watchDraw(); toast('Abgleich ausgeschaltet. Übernommene Werte bleiben erhalten.'); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncWatch(false); });
window.syncWatchSoon = () => syncWatch(false);
if (window.claude?.use) claude.use('mcp').then(m => { mcp = m; if (!m) return; watchDraw(); syncWatch(false); }).catch(() => {});
