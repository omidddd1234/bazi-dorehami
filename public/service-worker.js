// Offline-First Service Worker for "بازی دورهمی" (Bazi Dorehami)
// Provides full offline caching for PWABuilder APK packaging & standalone installation

const CACHE_NAME = 'bazi-dorehami-offline-v6';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './app-logo.png',
  './apple-touch-icon.png',
  './icon.svg',
  './pwa-192x192.png',
  './pwa-512x512.png',
  './pwa-maskable-512x512.png',
  './assets/audio/music-1.mp3',
  './assets/audio/music-2.mp3',
  './assets/audio/music-3.mp3',
  './assets/audio/alarm.mp3',
  './assets/app/logo-dorehami.jpg',
  './assets/app/spy-cover.jpg',
  './assets/app/codenames-box.jpg',
  './assets/app/codenames-cards-sample.jpg',
  './assets/app/tut-cn-1-lobby.jpg',
  './assets/app/tut-cn-2-avatars.jpg',
  './assets/app/tut-cn-3-curtain.jpg',
  './assets/app/tut-cn-4-spymaster.jpg',
  './assets/app/tut-cn-5-operative.jpg',
  './assets/app/tut-cn-6-victory.jpg',
  './assets/codenames/white_tile_0.jpg',
  './assets/codenames/white_tile_1.jpg',
  './assets/codenames/white_tile_2.jpg',
  './assets/codenames/white_tile_3.jpg',
  './assets/codenames/white_tile_4.jpg',
  './assets/codenames/white_tile_5.jpg',
  './assets/codenames/blue_circle_0.jpg',
  './assets/codenames/blue_circle_1.jpg',
  './assets/codenames/blue_circle_2.jpg',
  './assets/codenames/blue_circle_3.jpg',
  './assets/codenames/blue_circle_4.jpg',
  './assets/codenames/blue_circle_5.jpg',
  './assets/codenames/red_circle_0.jpg',
  './assets/codenames/red_circle_1.jpg',
  './assets/codenames/red_circle_2.jpg',
  './assets/codenames/red_circle_3.jpg',
  './assets/codenames/red_circle_4.jpg',
  './assets/codenames/red_circle_5.jpg',
  './assets/codenames/blue_bust_0.jpg',
  './assets/codenames/blue_bust_1.jpg',
  './assets/codenames/blue_bust_2.jpg',
  './assets/codenames/blue_bust_3.jpg',
  './assets/codenames/blue_bust_4.jpg',
  './assets/codenames/blue_bust_5.jpg',
  './assets/codenames/red_bust_0.jpg',
  './assets/codenames/red_bust_1.jpg',
  './assets/codenames/red_bust_2.jpg',
  './assets/codenames/red_bust_3.jpg',
  './assets/codenames/red_bust_4.jpg',
  './assets/codenames/red_bust_5.jpg',
  './assets/codenames/card_assassin.jpg',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CORE_ASSETS).catch(() => {
        // Ignore individual missing asset errors during install
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME && key.startsWith('bazi-dorehami-')) {
              return caches.delete(key);
            }
            return Promise.resolve();
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only handle GET requests over http/https
  if (request.method !== 'GET' || !request.url.startsWith('http')) {
    return;
  }

  // Navigation requests or Vite dev scripts: Network-first with offline fallback
  if (
    request.mode === 'navigate' ||
    request.url.includes('/src/') ||
    request.url.includes('/node_modules/')
  ) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match('/index.html') || caches.match('/'))
        )
    );
    return;
  }

  // Static assets & fonts: Stale-While-Revalidate
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const networkFetch = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || networkFetch;
    })
  );
});
