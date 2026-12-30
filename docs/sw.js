// Önce internet, yoksa kayıtlı kopya. Böylece güncelleme kendiliğinden gelir, internetsiz de açılır.
const C = 'begonya-1.13.0', L = ["./","araclar.js","auth.js","aylik.js","defterler.js","excel.js","imsakiye.js","index.html","jsqr.js","logo.png","manifest.json","nobet.js","qrcode.js","rapor.js","sayim.js","simge-180.png","simge-512.png","store.js","style.css","surum.json","telefon.css","ui.js","web.js","zxing.js","zxing.wasm","bg/adacayi.svg","bg/begonya.svg","bg/botanik.svg","bg/gece.svg","bg/hero.svg","bg/raf.svg","bg/raf2.svg","afis/berroxin-k.jpg","afis/cinkopast-k.jpg","afis/imunol-complex-k.jpg","afis/imunol-complex-surup-k.jpg","afis/imunol-kapsul-k.jpg","afis/imunol-surup-kapsul-k.jpg","afis/naturalnest-pastil-k.jpg","afis/sambucus-complex-k.jpg","afis/sambucus-kapsul-k.jpg"];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(L))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('begonya-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
