// Service worker TILIK 27 (PWA). Naikkan versi CACHE apabila fail shell berubah
// supaya cache lama dibuang semasa pengaktifan.
// Strategi: navigasi & config — network-first (fallback cache);
// aset shell lain — cache-first dengan kemas kini latar belakang.
const CACHE = 'tilik27-v1';
const SHELL = [
  './',
  'index.html',
  'favicon.svg',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'css/tokens.css',
  'css/base.css',
  'css/tema.css',
  'css/setting.css',
  'css/chatbot.css',
  'css/aduan.css',
  'css/dashboard.css',
  'core/app.js',
  'core/tema.js',
  'core/store.js',
  'core/util.js',
  'core/components.js',
  'core/import.js',
  'core/setting.js',
  'core/settings.js',
  'core/chatbot.js',
  'core/ui-aduan.js',
  'core/aduan.js',
  'core/aduan-ui.js',
  'core/memo.js',
  'core/alat-masa.js',
  'core/waktu-solat.js',
  'core/draf.js',
  'core/analisis.js',
  'core/konteks.js',
  'core/rumusan.js',
  'core/carian.js',
  'core/chat-format.js',
  'core/pembantu.js',
  'core/ai.js',
  'core/identiti.js',
  'core/pilihan.js',
  'core/laluan.js',
  'core/imej.js',
  'core/sumber.js',
  'core/clock.js',
  'core/masa.js',
  'pages/dashboard.html',
  'pages/data.html',
  'pages/jadual.html',
  'pages/cerapan.html',
  'pages/laporan.html',
  'pages/chat-bot.html',
  'pages/setting.html',
  'pages/aduan.html',
  'config/app.json',
  'config/entities.json',
  'config/themes.json',
  'config/ai.json',
  'config/chatbot.json',
  'config/carian.json',
  'config/waktu-solat.json',
  'config/instruments/index.json',
  'config/instruments/pdp-sample-v1.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const rangkaianDulu = cacheResponse => fetch(request)
    .then(res => {
      if (res && res.ok) {
        const salinan = res.clone();
        caches.open(CACHE).then(cache => cache.put(request, salinan)).catch(() => {});
      }
      return res;
    })
    .catch(() => cacheResponse || caches.match(request, { ignoreSearch: true }));

  if (request.mode === 'navigate' || url.pathname.endsWith('.json') || url.pathname.includes('/config/')) {
    event.respondWith(rangkaianDulu(null));
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(cached => {
      const fetched = fetch(request).then(res => {
        if (res && res.ok) {
          const salinan = res.clone();
          caches.open(CACHE).then(cache => cache.put(request, salinan)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || fetched;
    })
  );
});
