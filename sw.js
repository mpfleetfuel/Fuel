/* Fleet Fuel Portal launcher: keeps the app shell (this page and icons) so the app opens even on a weak signal,
   and shows the phone notifications sent by the portal. The portal itself and all data always come live from Google. */
const CACHE = 'fuel-launcher-v2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
/* a notification from the portal (Firebase Cloud Messaging) */
self.addEventListener('push', e => {
  let p = {}; try { p = e.data ? e.data.json() : {}; } catch (x) { p = { data: { title: 'Fleet Fuel Portal', body: e.data ? e.data.text() : '' } }; }
  const d = p.data || (p.notification || {}) || {};
  e.waitUntil(self.registration.showNotification(d.title || 'Fleet Fuel Portal', { body: d.body || '', icon: './icon-192.png', badge: './icon-192.png', tag: d.tag || 'fp', renotify: true }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { for (const c of L) { if ('focus' in c) return c.focus(); } return self.clients.openWindow('./'); }));
});
