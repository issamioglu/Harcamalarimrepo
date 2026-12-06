// Harcamalarım — çevrimdışı çalışma için önbellek.
// Uygulama dosyaları telefonda saklanır; açılışta önce önbellekten yüklenir,
// internet varsa arka planda güncellenir (yeni sürüm bir sonraki açılışta görünür).
const CACHE = 'harcamalarim-v1';
const FILES = ['./index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const page = req.mode === 'navigate';
  const key = page ? './index.html' : req;
  const fresh = fetch(page ? './index.html' : req)
    .then(res => {
      if (res && res.ok && !res.redirected) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(key, copy));
      }
      return res;
    });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(
    caches.match(key, {ignoreSearch: true})
      .then(hit => hit || fresh)
      .catch(() => caches.match('./index.html'))
  );
});
