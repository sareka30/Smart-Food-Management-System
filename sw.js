/* Service Worker for Offline PWA Capabilities */
const CACHE_NAME = 'food-rescue-ai-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './login.html',
  './register.html',
  './dashboard.html',
  './donor.html',
  './ngo.html',
  './volunteer.html',
  './admin.html',
  './profile.html',
  './reports.html',
  './settings.html',
  './assets/css/styles.css',
  './assets/js/utils.js',
  './assets/js/storage.js',
  './assets/js/auth.js',
  './assets/js/ai.js',
  './assets/js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request).catch(() => {
        return caches.match('./index.html');
      });
    })
  );
});
