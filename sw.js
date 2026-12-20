/* رمضانك — التطبيق اتنقل على https://ramadanak.pages.dev — السيرفس وركر ده بيمسح الكاش القديم ويسيب المكان */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    } catch (err) { /* ignore */ }
    try { await self.registration.unregister(); } catch (err) { /* ignore */ }
    const cl = await self.clients.matchAll({ type: 'window' });
    cl.forEach((c) => { try { if (c.navigate) c.navigate(c.url).catch(() => {}); } catch (err) { /* ignore */ } });
  })());
});
