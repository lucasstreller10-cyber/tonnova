const NAME = 'tonnova-b51b697aec', FILES = ["./","account.js","ai.js","app.js","archivo.woff2","core.js","data-food.js","data-training.js","datenschutz/","demo.js","food.js","health.js","icon-180.png","icon-192.png","icon-512.png","icon-maskable.png","manifest.webmanifest","progress.js","start.js","store.js","style.css","ui.js","web.css","web.js","workout.js"];
const fill = () => caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))));
self.addEventListener('install', e => e.waitUntil(fill().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('tonnova-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(NAME), hit = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('./'));
    if (hit) return hit;
    // Speicher fehlt, etwa weil eine andere App unter derselben Adresse aufgeräumt hat: laden und wieder auffüllen
    const r = await fetch(e.request); if (e.request.mode === 'navigate') e.waitUntil(fill().catch(() => {}));
    return r;
  })());
});
