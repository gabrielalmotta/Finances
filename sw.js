// Guarda o app no aparelho para funcionar sem internet.
// Se mudar o index.html, troque o número da versão abaixo (v1 -> v2).
const CACHE = 'financas-v1';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return;
  const rede = fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return r;
  });
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(salvo => salvo || rede.catch(() => caches.match('./index.html')))
  );
  e.waitUntil(rede.then(() => {}, () => {}));
});
