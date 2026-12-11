const CACHE_NAME = 'starfall-pwa-v5';
// 相对路径：SW 只接管自己所在的那一层，部署在 /ec/games/olo/ 下时
// 缓存的是 /ec/games/olo/xxx，不会把整个域名的首页吞进来。
const CORE_URLS = [
  './',
  'manifest.webmanifest',
  'icon.svg',
  'pwa-192x192.png',
  'pwa-512x512.png',
  'apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_URLS).catch(() => {}))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

// SW 的作用域前缀（'/' 或 '/ec/games/olo/'），下面所有判断都相对它做，
// 这样同一份文件既能在根上跑，也能挂在任意子路径下。
const SCOPE = new URL(self.registration.scope).pathname;

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const rel = url.pathname.startsWith(SCOPE) ? url.pathname.slice(SCOPE.length) : null;
  // 不归 SW 管的：接口、音库、音频台页面、音频流
  if (
    rel === null ||
    rel.startsWith('api/') ||
    rel === 'voice' ||
    rel.startsWith('voice/') ||
    rel === 'lab' ||
    rel.startsWith('lab/') ||
    rel === 'audio' ||
    rel.startsWith('audio/')
  ) {
    return;
  }

  // HTML / navigation: network-first so new builds always load, fallback to cache offline
  if (req.mode === 'navigate' || rel === '' || rel.endsWith('.html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./'))),
    );
    return;
  }

  // Static game assets (portraits, 3D kart bins, icons): cache-first with background refresh
  if (
    /\.(png|webp|svg|bin|webmanifest|css|js)$/i.test(url.pathname) &&
    !url.pathname.endsWith('/sw.js')
  ) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        });
      }),
    );
  }
});
