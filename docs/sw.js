// Önce internet, yoksa kayıtlı kopya. Böylece güncelleme kendiliğinden gelir, internetsiz de açılır.
const C = 'begonya-1.8.0', L = ["./","auth.js","excel.js","index.html","jsqr.js","logo.png","manifest.json","nobet.js","rapor.js","simge-180.png","simge-512.png","store.js","style.css","surum.json","telefon.css","ui.js","web.js","bg/adacayi.svg","bg/begonya.svg","bg/botanik.svg","bg/gece.svg","bg/hero.svg"];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(L))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('begonya-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
