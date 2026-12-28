const CACHE_NAME = 'yt-reminder-v3';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './src/styles/main.css',
  './src/js/config.js',
  './src/js/utils/format.js',
  './src/js/utils/date.js',
  './src/js/state.js',
  './src/js/services/alerts.js',
  './src/js/services/calendar.js',
  './src/js/ui/dom.js',
  './src/js/ui/modal.js',
  './src/js/ui/render.js',
  './src/js/events.js',
  './src/js/main.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
