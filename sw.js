/* رمضانك — service worker: shell + offline */
const V = 'ramadanak-v14';
const SHELL = [
  './',
  './app.html',
  './offline.html',
  './manifest.webmanifest',
  './assets/css/app.css',
  './assets/css/reader.css',
  './assets/js/app.js',
  './assets/js/views2.js',
  './assets/data/pages.json',
  './assets/js/mushaf-pages.js',
  './assets/css/qibla-imsakiya.css',
  './assets/js/qibla-imsakiya.js',
  './assets/data/audio.json',
  './assets/data/credits.json',
  './assets/data/preparation-tasks.json',
  './assets/data/daily-actions.json',
  './assets/css/prep.css',
  './assets/js/prep.js',
  './assets/js/reconcile.js',
  './assets/js/season.js',
  './assets/css/season.css',
  './assets/js/personal.js',
  './assets/css/goals.css',
  './assets/data/reconciliation-messages.json',
  './assets/js/prep.js',
  './assets/data/adhkar.json',
  './assets/css/adhkar.css',
  './assets/css/pages.css',
  './assets/css/cards.css',
  './assets/js/adhkar.js',
  './assets/js/onboard.js',
  './assets/js/store.js',
  './assets/js/prayer.js',
  './assets/js/data.js',
  './assets/js/icons.js',
  './assets/js/ui.js',
  './assets/js/content.js',
  './assets/img/mushaf-page.webp',
  './assets/icons/favicon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    // لو صورة واحدة فشلت، ما نوقفش التثبيت كله
    await Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== V).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // صفحات: شبكة الأول، وبعدين الكاش، وبعدين صفحة offline
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        const c = await caches.open(V);
        c.put(req, res.clone());
        return res;
      } catch {
        const cached = await caches.match(req);
        return cached || caches.match('./offline.html');
      }
    })());
    return;
  }

  // صور وأصول: من الكاش فورًا مع تحديث في الخلفية
  if (url.origin === location.origin) {
    e.respondWith((async () => {
      const cached = await caches.match(req);
      const net = fetch(req).then((res) => {
        if (res && res.ok) caches.open(V).then((c) => c.put(req, res.clone()));
        return res;
      }).catch(() => null);
      return cached || (await net) || new Response('', { status: 504 });
    })());
    return;
  }

  // خطوط جوجل: من الكاش لو موجود
  if (/fonts\.(googleapis|gstatic)\.com/.test(url.host)) {
    e.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try {
        const res = await fetch(req);
        if (res && (res.ok || res.type === 'opaque')) caches.open(V).then((c) => c.put(req, res.clone()));
        return res;
      } catch {
        return new Response('', { status: 504 });
      }
    })());
  }
});
