// Life OS v6.4 · Hardened Offline-First Service Worker
// Раздельные стратегии кэширования, защита чужих кэшей домена и безопасное обновление

const CACHE_PREFIX = 'life-os-';
const CACHE_VERSION = 'v6-4-1';
const STATIC_CACHE = CACHE_PREFIX + 'static-' + CACHE_VERSION;
const RUNTIME_CACHE = CACHE_PREFIX + 'runtime-' + CACHE_VERSION;
const MAX_RUNTIME_ENTRIES = 60;

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) =>
      Promise.allSettled(
        PRECACHE_URLS.map((url) =>
          fetch(url, { cache: 'no-cache' }).then((res) => {
            if (res && res.ok) return cache.put(url, res);
          })
        )
      )
    )
  );
  // Не вызываем skipWaiting() принудительно, чтобы не сломать открытые вкладки до сохранения данных;
  // клиент отправляет { type: 'SKIP_WAITING' } после подтверждённого сохранения в IndexedDB.
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith(CACHE_PREFIX) && k !== STATIC_CACHE && k !== RUNTIME_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  const data = event && event.data;
  if (!data) return;
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (data.type === 'GET_VERSION' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ version: CACHE_VERSION, staticCache: STATIC_CACHE });
  }
});

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxEntries) {
    const excess = keys.length - maxEntries;
    for (let i = 0; i < excess; i++) {
      await cache.delete(keys[i]);
    }
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Не перехватываем и не кэшируем внешние API (Google Apps Script, Nominatim, OSM, Telegram)
  if (url.origin !== self.location.origin) return;

  // 1. Навигационные запросы (HTML): Network-First с безопасным офлайн-fallback на index.html
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(STATIC_CACHE).then((c) => c.put('./index.html', copy));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(req);
          if (cached) return cached;
          return (await caches.match('./index.html')) || (await caches.match('./')) ||
            new Response('Офлайн: кэш Life OS ещё не инициализирован.', {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' }
            });
        })
    );
    return;
  }

  // 2. Статические и медиа-ресурсы (CSS, JS, JSON, изображения): Stale-While-Revalidate
  // Никогда не возвращаем HTML в ответ на запрос CSS/JS/изображения!
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const ct = (res.headers.get('content-type') || '').toLowerCase();
            // Защита от кэширования HTML-заглушки вместо JS/CSS/Image
            if (!ct.includes('text/html')) {
              const copy = res.clone();
              caches.open(RUNTIME_CACHE).then((c) => {
                c.put(req, copy).then(() => trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES));
              });
            }
          }
          return res;
        })
        .catch(() => null);

      if (cached) return cached;
      return networkFetch.then((res) => res || new Response('', { status: 504 }));
    })
  );
});
