/* Service worker — guarda la app para que funcione sin internet.
   Al publicar cambios, sube el número de VERSION para que los teléfonos se actualicen. */
const VERSION = 'v1.0.0';
const CACHE = 'cuaderno-asamblea-' + VERSION;
const ASSETS = [
  "./",
  "index.html",
  "style.css",
  "app.js",
  "manifest.webmanifest",
  "favicon.ico",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png",
  "icons/favicon-48.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-192.png",
  "icons/icon-maskable-512.png",
  "fonts/poppins-latin-400-normal.woff2",
  "fonts/poppins-latin-700-italic.woff2",
  "fonts/poppins-latin-700-normal.woff2",
  "fonts/poppins-latin-ext-400-normal.woff2",
  "fonts/poppins-latin-ext-700-italic.woff2",
  "fonts/poppins-latin-ext-700-normal.woff2",
  "img/ayudar.jpg",
  "img/barac.jpg",
  "img/bautismo.jpg",
  "img/daniel.jpg",
  "img/familia.jpg",
  "img/futuro.jpg",
  "img/hijos.jpg",
  "img/portada.jpg",
  "img/sunamita.jpg",
  "img/tentaciones.jpg"
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(ASSETS.map(u => c.add(new Request(u, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('cuaderno-asamblea-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Responde desde la copia guardada y la refresca en segundo plano */
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res && res.ok) cache.put(r, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    if (res) return res;
    if (r.mode === 'navigate') return (await cache.match('index.html')) || (await cache.match('./'));
    return Response.error();
  })());
});
