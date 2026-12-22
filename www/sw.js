const CACHE_NAME = 'matecheck-v1.0.4';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/tokens.css',
  './css/layout.css',
  './css/components.css',
  './vendor/chess.js',
  './vendor/stockfish.js',
  './js/app.js',
  './js/i18n.js',
  './js/store.js',
  './js/chess/pieces.js',
  './js/chess/fenValidator.js',
  './js/chess/stockfishManager.js',
  './js/chess/fx.js',
  './js/chess/onlineApi.js',
  './js/components/board.js',
  './js/data/puzzles.js',
  './js/data/openings.js',
  './js/data/rules.js',
  './js/data/pcLabData.js',
  './js/sections/analyzer.js',
  './js/sections/play.js',
  './js/sections/puzzles.js',
  './js/sections/openings.js',
  './js/sections/rules.js',
  './js/sections/clock.js',
  './js/sections/pcLab.js',
  './js/sections/history.js',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Allow external CDN requests (Stockfish, Lichess, Chess.com) to go straight to network
  if (url.origin !== self.location.origin) {
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((resp) => {
        if (resp && resp.status === 200 && event.request.method === 'GET') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return resp;
      });
    })
  );
});
