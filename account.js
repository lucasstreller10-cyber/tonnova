// Konto: Anmelden, Registrieren, Passwort, Abgleich. Nur aktiv, wenn die App mit einem Kontodienst gebaut ist.
const acc = () => (window.TonnovaNative || window.TonnovaWeb)?.account;
let syncState = '', Q = { mode: 'an', mail: '' };
async function startAccount() {
  const n = window.TonnovaNative || window.TonnovaWeb; if (!n?.startAccount) return;
  try { const a = await n.startAccount(Store); if (!a) return; a.state(s => { if (s) syncState = s; const b = $('#acc'); if (b) b.innerHTML = accBox(); if (booted && a.user() && !prof() && !WZ && !sheet.open) render(); }); if (!prof() && booted) render(); if (a.user()) a.consent() ? a.begin() : consentSheet(); } catch (e) { console.error('Konto', e); }
}
function accBox() {
  const a = acc(); if (!a || Store.mode === 'demo') return ''; const u = a.user();
  if (!u) return `<div class="panel"><h3>Konto</h3><p class="s">Mit einem Konto sind deine Daten gesichert und auf jedem deiner Geräte da. Du kannst die App auch ohne Konto nutzen.</p><div class="btns"><button class="b" data-a="account">Anmelden oder Konto anlegen</button><button class="b l" data-a="logout">Abmelden</button></div></div>`;
  const st = { laeuft: 'Wird abgeglichen …', offline: `Gerade nicht erreichbar. ${a.sync.open() ? `${a.sync.open()} Änderungen warten auf diesem Gerät.` : 'Deine Daten sind auf diesem Gerät.'}`, fertig: 'Alles gesichert.' }[syncState] || 'Verbunden.';
  return `<div class="panel"><h3 style="overflow-wrap:anywhere">${esc(u.email || 'Mit Apple angemeldet')}</h3><p class="s" role="status">${st}</p>${a.verified() ? '' : `<p class="s">Bestätige noch deine E-Mail-Adresse über den Link in unserer Mail, damit du dein Passwort zurücksetzen kannst. <button class="t" style="min-height:0" data-a="acverify">Mail erneut senden</button></p>`}<div class="btns"><button class="b l" data-a="accsync">Jetzt abgleichen</button><button class="b l" data-a="accout">Abmelden</button></div><button class="t" data-a="accdel">${ic('trash')}Konto löschen</button><div id="accx"></div></div>`;
}
A.acverify = async (d, b) => { if (await tryAcc(b, async () => { await acc().verifyMail(); return true; })) toast('Mail ist unterwegs. Schau auch im Spam-Ordner nach.'); };
// Apples eigenes Zeichen aus der Systemschrift, nur auf Apple-Geräten sichtbar
const APPLE = '<span aria-hidden="true" style="font:20px/1 -apple-system,system-ui">\uF8FF</span>';
const mailField = `<label>E-Mail<input id="ac-m" name="mail" type="email" autocomplete="username" inputmode="email" autocapitalize="none" required data-i="acmail"></label>`;
I.acmail = (_, el) => { Q.mail = el.value.trim(); };
A.account = () => {
  const neu = Q.mode === 'neu', a = acc();
  openSheet(neu ? 'Konto anlegen' : 'Anmelden', `${a.apple ? `<button class="b w apple" data-a="acapple">${APPLE}Mit Apple ${neu ? 'registrieren' : 'anmelden'}</button><div class="or">oder mit E-Mail</div>` : ''}
  <form data-s="acgo" class="sb" style="padding:0">${mailField}<label>Passwort<input id="ac-p" name="pw" type="password" autocomplete="${neu ? 'new-password' : 'current-password'}" minlength="${neu ? 8 : 1}" required></label>${neu ? '<p class="s">Mindestens 8 Zeichen.</p>' : ''}<p class="err" id="ac-e" role="alert"></p><button class="b w">${neu ? 'Konto anlegen' : 'Anmelden'}</button></form>
  <div class="hd"><button class="t" data-a="acmode" data-v="${neu ? 'an' : 'neu'}">${neu ? 'Ich habe schon ein Konto' : 'Neues Konto anlegen'}</button>${neu ? '' : '<button class="t" data-a="acforgot">Passwort vergessen</button>'}</div>`);
  $('#ac-m', sheet).value = Q.mail;
};
A.acmode = d => { Q.mode = d.v; A.account(); };
async function tryAcc(form, f) {
  const b = form?.querySelector?.('.b:not(.l)') || form, e = form?.querySelector?.('.err') || $('.err', sheet), old = b.innerHTML; b.disabled = true; b.textContent = 'Einen Moment …'; if (e) e.textContent = '';
  try { return await f(); } catch (x) { if (x?.code !== 'abgebrochen') { if (e?.isConnected) e.textContent = x.message || 'Das hat nicht geklappt.'; else toast(x.message || 'Das hat nicht geklappt.'); } return null; } finally { b.disabled = false; b.innerHTML = old; }
}
const entered = r => { if (!r) return; setOut(0); Pics.claim(r.id || acc().user()?.id).catch(() => {}); try { localStorage.removeItem('tonnova:gast'); } catch {} Q = { mode: 'an', mail: '' }; r.consent ? firstSync(acc().begin()) : consentSheet(); };
A.acgo = async (f, form) => { const r = await tryAcc(form, () => Q.mode === 'neu' ? acc().signUp(f.mail.trim(), f.pw) : acc().signIn(f.mail.trim(), f.pw)); entered(r); };
A.acapple = async (d, b) => entered(await tryAcc(b, () => acc().withApple()));
A.acforgot = () => { openSheet('Passwort vergessen', `<form data-s="acreset" class="sb" style="padding:0"><p>Du bekommst eine Mail mit einem Link. Darüber legst du ein neues Passwort fest.</p>${mailField}<p class="err" id="ac-e" role="alert"></p><button class="b w">Link schicken</button></form>`, { back: prof() ? A.account : null }); $('#ac-m', sheet).value = Q.mail; };
A.acreset = async (f, form) => { if (await tryAcc(form, async () => { await acc().forgot(f.mail.trim()); return true; })) openSheet('Schau in dein Postfach', `<p>Gibt es zu <b style="overflow-wrap:anywhere">${esc(Q.mail)}</b> ein Konto, ist jetzt eine Mail mit einem Link unterwegs. Schau auch im Spam-Ordner nach.</p><p>Leg über den Link ein neues Passwort fest und melde dich damit hier an.</p><button class="b w" data-a="${prof() ? 'account' : 'sheetclose'}">Zur Anmeldung</button>`); };

function consentSheet() {
  openSheet('Deine Daten im Konto', `<p>Tonnova speichert Training, Ernährung, Gewicht, Schlaf, Schritte und angegebene Krankheiten und Unverträglichkeiten in deinem Konto, damit sie gesichert und auf deinen Geräten verfügbar sind. Dazu gehören Angaben zu deiner Gesundheit. Sie liegen in einer Datenbank bei Google (Firebase) und werden nicht für Werbung genutzt.</p><p>Mit dem Löschen des Kontos ziehst du die Einwilligung zurück, und die Daten im Konto werden entfernt.</p>${acc().privacyUrl ? `<p><a href="${esc(acc().privacyUrl)}" target="_blank" rel="noopener">Datenschutzerklärung</a></p>` : ''}<button class="b w" data-a="acyes">Einwilligen und abgleichen</button><button class="b l w" data-a="acno">Nicht einwilligen und abmelden</button>`);
}
A.acyes = async (d, b) => firstSync(await tryAcc(b, () => { const p = acc().agree(); return p.then(ok => ok ? true : false); }));
A.acno = async () => { await acc().signOut(true).catch(() => {}); closeSheet(); if (booted) render(1); toast('Abgemeldet. Deine Daten bleiben nur auf diesem Gerät.'); };
async function firstSync(p) {
  if (p === null) return; const ok = await p; closeSheet();
  if (prof()) { S.tab = 'heute'; render(); toast(ok ? 'Angemeldet. Deine Daten sind abgeglichen.' : 'Angemeldet. Der Abgleich folgt, sobald du Netz hast.'); } else { render(); toast(ok ? 'Angemeldet. Richte jetzt dein Profil ein.' : 'Angemeldet, aber gerade ohne Netz. Deine Daten kommen, sobald du wieder verbunden bist.'); }
}
A.accsync = async () => { const ok = await acc().sync.run(); toast(ok ? 'Alles gesichert' : 'Keine Verbindung. Die App versucht es später wieder.'); };
A.accout = async (d, b) => { if (D.main.active) return toast('Beende zuerst dein laufendes Training.'); const r = await tryAcc(b, () => acc().signOut()); if (r === false) $('#accx').innerHTML = `<p>${acc().sync.open()} Änderungen sind noch nicht im Konto. Beim Abmelden gehen sie verloren.</p><div class="btns"><button class="b" data-a="accsync">Erneut versuchen</button><button class="b l" data-a="accforce">Trotzdem abmelden</button></div>`; else if (r) toast('Abgemeldet. Deine Daten bleiben im Konto.'); };
// Ohne Konto heißt Abmelden: zurück zum Anmeldebildschirm, die Daten bleiben auf dem Gerät
const locked = () => { try { return Store.mode !== 'demo' && localStorage.getItem('tonnova:aus') === '1'; } catch { return false; } }, setOut = v => { try { v ? localStorage.setItem('tonnova:aus', '1') : localStorage.removeItem('tonnova:aus'); } catch {} };
A.logout = () => { if (D.main.active || FW) return toast('Beende zuerst dein laufendes Training.'); if (acc()?.user()) { const b = $('#acc [data-a=accout]'); b?.scrollIntoView({ block: 'center' }); return A.accout({}, b); } setOut(1); closeSheet(); render(); scrollTo(0, 0); toast('Abgemeldet. Deine Daten bleiben auf diesem Gerät.'); };
A.accforce = async () => { await acc().signOut(true); if (!prof()) render(); toast('Abgemeldet'); };
A.accdel = () => { const m = acc().user().email; $('#accx').innerHTML = `<form data-s="accdel2" class="sb" style="padding:0;gap:14px"><p>Das löscht dein Konto und alle Daten darin sowie auf diesem Gerät. Es lässt sich nicht rückgängig machen. Sichere deine Daten vorher, wenn du sie behalten willst.</p>${m ? '<label>Passwort zur Bestätigung<input id="ac-d" name="pw" type="password" autocomplete="current-password" required></label>' : ''}<p class="err" id="ac-e" role="alert"></p><div class="btns"><button class="b">Konto endgültig löschen</button><button type="button" class="b l" data-a="profile">Abbrechen</button></div></form>`; $('#accx').scrollIntoView({ block: 'center' }); };
A.accdel2 = async (f, form) => { if (await tryAcc(form, async () => { const l = await Pics.all().catch(() => []); await acc().remove(f.pw); await Pics.clear(l).catch(() => {}); return true; })) { closeSheet(); toast('Dein Konto ist gelöscht'); } };
