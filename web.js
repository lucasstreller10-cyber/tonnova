// Nur in der Web-Beta: Installieren über den Home-Bildschirm, offline, Sichern als Datei
(() => {
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const inApp = /FBAN|FBAV|Instagram|WhatsApp|Snapchat|TikTok|musical_ly|Line\/|LinkedInApp|; wv\)/i.test(ua) || (ios && !/Safari\//.test(ua));
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let offer = null, stay = false; try { stay = sessionStorage.getItem('tonnova:browser') === '1'; } catch {}
  const app = window.TonnovaWeb = { installed, phone: ios || android };

  // Auf dem iPhone hat die installierte App einen eigenen Speicher. Darum erst installieren, dann einrichten.
  const step = t => `<li><span>${t}</span></li>`;
  const how = () => inApp
    ? `<ol class="ol">${step(`Tippe oben oder unten auf das Menü und öffne diese Seite in <b>${ios ? 'Safari' : 'Chrome'}</b>.`)}${step('Dort geht es mit der Installation weiter.')}</ol><button class="b l w" data-a="weblink">Link kopieren</button>`
    : ios ? `<ol class="ol">${step('Tippe in Safari auf <b>Teilen</b>. Siehst du es nicht gleich, liegt es im Seitenmenü mit den drei Punkten.')}${step('Scrolle nach unten und wähle <b>Zum Home-Bildschirm</b>.')}${step('Lass <b>Als Web-App öffnen</b> eingeschaltet und tippe auf <b>Hinzufügen</b>.')}${step('Öffne Tonnova ab jetzt über das neue Symbol.')}</ol>`
    : offer ? `<button class="b w" data-a="webinstall">Tonnova installieren</button>`
    : `<ol class="ol">${step('Öffne in Chrome das Menü mit den drei Punkten.')}${step('Wähle <b>Zum Startbildschirm hinzufügen</b> und dann <b>Installieren</b>.')}${step('Öffne Tonnova ab jetzt über das neue Symbol.')}</ol>`;
  app.landing = () => {
    if (!app.phone || installed() || stay) return '';
    return `<header class="field hero"><div class="wrap" style="max-width:640px">${brand}${startDisc()}<h1>Hol dir Tonnova auf dein Handy</h1><p class="s" style="font-size:16px;margin-top:10px">Kostenlose Beta. Sie braucht keinen App Store und läuft danach auch ohne Internet.</p></div></header>
    <main class="wrap" style="max-width:640px"><section class="panel" id="how"><h2>So geht’s</h2>${how()}</section>
    <div class="btns"><button class="b l" data-a="demoon">Erst mit Beispieldaten umsehen</button></div><button class="t" data-a="webstay">Lieber hier im Browser nutzen</button></main>`;
  };
  const redraw = () => { if (booted && !prof() && $('#how')) render(1); };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; redraw(); });
  addEventListener('appinstalled', () => { offer = null; toast('Tonnova ist installiert. Öffne es über das neue Symbol.'); });
  A.webinstall = async () => { const o = offer; if (!o) return; offer = null; o.prompt(); await o.userChoice.catch(() => {}); redraw(); };
  A.webstay = () => { stay = true; try { sessionStorage.setItem('tonnova:browser', '1'); } catch {} render(); };
  A.weblink = async () => { try { await navigator.clipboard.writeText(location.origin + location.pathname); toast('Link kopiert'); } catch { toast(location.origin + location.pathname); } };

  // Sicherung als Datei: Teilen-Menü auf dem Handy, sonst Download
  downloads = { async save({ filename, data }) {
    const f = new File([data], filename, { type: 'application/json' });
    if (app.phone && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') throw { code: 'cancelled' }; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast('Sicherung gespeichert');
  } };

  // Den Browser bitten, die Daten nicht wegzuräumen
  if (installed()) navigator.storage?.persist?.().catch(() => {});

  // Offline und Aktualisierung
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'activated' && had) toast('Eine neue Version ist da. Du siehst sie beim nächsten Öffnen.'); }); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(e => console.warn('Offline', e));
  const had = !!navigator.serviceWorker?.controller;
})();
