// Life OS v6.8.0 · Hardened Offline-First Service Worker
// Раздельные стратегии кэширования, изоляция кэшей, защита приватных данных

const CACHE_PREFIX = 'life-os-';
const CACHE_VERSION = 'v7-2-1';
const STATIC_CACHE = CACHE_PREFIX + 'static-' + CACHE_VERSION;
const RUNTIME_CACHE = CACHE_PREFIX + 'runtime-' + CACHE_VERSION;
const MAX_RUNTIME_ENTRIES = 60;

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './styles.css',
  './redesign.css',
  './schema.js',
  './core.js',
  './modules.js',
  './editor.js',
  './media.js',
  './v6-compat.js',
  './app.js',
  './ai.js',
  './ext-pages-editor.js',
  './ext-db-views.js',
  './ext-auto-ai-io.js',
  './ext-structuring.js',
  './ext-tables-media.js',
  './ext-db-props.js',
  './ext-formulas.js',
  './ext-forms-tasks.js',
  './ext-dash-search.js',
  './ext-ai-suite.js',
  './ext-io-integrations.js',
  './ext-ui-security.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) =>
      Promise.all(
        PRECACHE_URLS.map((url) =>
          fetch(url, { cache: 'no-cache' }).then((res) => {
            if (!res || !res.ok) {
              throw new Error('Precache failed for ' + url + ': ' + (res ? res.status : 'no response'));
            }
            return cache.put(url, res);
          })
        )
      )
    )
  );
  // Не вызываем skipWaiting() принудительно — клиент шлёт SKIP_WAITING после подтверждения записи в IndexedDB.
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      const oldCaches = keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== STATIC_CACHE && k !== RUNTIME_CACHE);
      return Promise.all(oldCaches.map((k) => caches.delete(k))).then(() => {
        // Вызываем claim() только при обновлении существующей версии, чтобы первый визит не вызывал перезагрузку.
        if (oldCaches.length > 0) return self.clients.claim();
      });
    })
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

  // Никогда не перехватываем и не кэшируем запросы с Authorization (приватный Google Drive API)
  if (req.headers && req.headers.has('authorization')) return;

  const url = new URL(req.url);
  // Явно пропускаем любые внешние домены (Google OAuth, Drive API, Apps Script, OSM, Telegram)
  if (url.origin !== self.location.origin) return;

  // 1. Навигация (HTML): Network-First с быстрым офлайн-fallback на index.html
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const cc = (res.headers.get('cache-control') || '').toLowerCase();
            if (!cc.includes('no-store') && !cc.includes('private')) {
              const copy = res.clone();
              caches.open(STATIC_CACHE).then((c) => c.put('./index.html', copy));
            }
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

  // 2. Статические ресурсы оболочки (CSS, JS, JSON, иконки): Stale-While-Revalidate (сначала RUNTIME_CACHE, потом STATIC_CACHE)
  event.respondWith(
    caches.open(RUNTIME_CACHE)
      .then((rt) => rt.match(req))
      .then((rtHit) => rtHit || caches.open(STATIC_CACHE).then((st) => st.match(req)))
      .then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const ct = (res.headers.get('content-type') || '').toLowerCase();
            const cc = (res.headers.get('cache-control') || '').toLowerCase();
            if (!ct.includes('text/html') && !cc.includes('no-store') && !cc.includes('private')) {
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
