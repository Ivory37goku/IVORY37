'use strict';

const CACHE_PREFIX = 'creaciones-release-index-';
const CACHE_NAME = CACHE_PREFIX + 'v1';
const RELEASE_INDEX_PATHS = new Set([
  '/Ivory37goku/gestion-clientes/creaciones-releases/releases.json',
  '/Ivory37goku/ivory37-control-laboral/creaciones-releases/releases.json'
]);

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
    .map(key => caches.delete(key)));
  await self.clients.claim();
})()));

async function releaseIndex(request, cacheKey) {
  try {
    const response = await fetch(request);
    if (response.ok && response.type !== 'opaque') {
      try {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(cacheKey, response.clone());
      } catch (_) { /* Network data remains usable if the cache cannot be written. */ }
    }
    if (response.status < 500) return response;
    const cached = await caches.match(cacheKey, { cacheName: CACHE_NAME }).catch(() => undefined);
    return cached || response;
  } catch (error) {
    const cached = await caches.match(cacheKey, { cacheName: CACHE_NAME }).catch(() => undefined);
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== 'https://raw.githubusercontent.com' || !RELEASE_INDEX_PATHS.has(url.pathname)) return;
  event.respondWith(releaseIndex(event.request, url.origin + url.pathname));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  if (typeof event.notification.data?.url !== 'string') return;
  let url;
  try { url = new URL(event.notification.data.url); } catch (_) { return; }
  if (url.origin === self.location.origin && url.href.startsWith(self.registration.scope)) {
    event.waitUntil(self.clients.openWindow(url.href));
  }
});
