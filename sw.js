/* رمضانك — service worker: shell + offline + تحديث تلقائي */
const V = 'ramadanak-v15';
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
    await Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== V).map((k) => caches.delete(k)));
    await self.clients.claim();
    const cl = await self.clients.matchAll({ type: 'window' });
    cl.forEach((c) => {
      try { c.postMessage({ type: 'ramadanak-updated', version: V }); } catch (e) { /* ignore */ }
    });
    cl.forEach((c) => {
      try { if (c.navigate) c.navigate(c.url).catch(() => {}); } catch (e) { /* ignore */ }
    });
  })());
});

async function netFirst(req, fallbackPage) {
  const c = await caches.open(V);
  try {
    const res = await fetch(req, { cache: 'no-cache' });
    if (res && res.ok) c.put(req, res.clone()).catch(() => {});
    return res;
  } catch {
    const cached = await caches.match(req);
    if (cached) return cached;
    if (fallbackPage) return (await caches.match('./offline.html')) || new Response('', { status: 504 });
    return new Response('', { status: 504 });
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (req.mode === 'navigate' || (url.origin === location.origin && /\.html?$/.test(url.pathname))) {
    e.respondWith(netFirst(req, true));
    return;
  }

  if (url.origin === location.origin && /\.(js|css|json|webmanifest)$/.test(url.pathname)) {
    e.respondWith(netFirst(req, false));
    return;
  }

  if (url.origin === location.origin) {
    e.respondWith((async () => {
      const cached = await caches.match(req);
      const net = fetch(req).then((res) => {
        if (res && res.ok) caches.open(V).then((c) => c.put(req, res.clone())).catch(() => {});
        return res;
      }).catch(() => null);
      return cached || (await net) || new Response('', { status: 504 });
    })());
    return;
  }

  if (/fonts\.(googleapis|gstatic)\.com/.test(url.host)) {
    e.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try {
        const res = await fetch(req);
        if (res && (res.ok || res.type === 'opaque')) caches.open(V).then((c) => c.put(req, res.clone())).catch(() => {});
        return res;
      } catch {
        return new Response('', { status: 504 });
      }
    })());
  }
});
