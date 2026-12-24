// Coquille : réseau d'abord, cache en secours. Images Riot : cache d'abord.
const V = 'duololgo-__BUILD__', IMG = 'duololgo-img';
const SHELL = ['./', 'style.css', 'data/game.json', 'data/meta.json', 'data/vs.json', 'img/map/rift.png', 'img/nunu.jpg', 'manifest.webmanifest', 'img/icon-192.png', ...['blue', 'red', 'gromp', 'krugs', 'wolves', 'raptors', 'crab', 'grub', 'herald', 'baron', 'drake_fire', 'drake_earth', 'drake_water', 'drake_air', 'drake_hextech', 'drake_chemtech', 'drake_elder'].map(x => `img/mob/${x}.png`), ...['app', 'cls', 'coach', 'live', 'sim', 'debrief', 'content', 'data', 'env', 'ex', 'gen', 'kit', 'map', 'roles', 'sound', 'stats', 'store', 'topo'].map(x => `js/${x}.js`), 'fonts/marcellus.woff2', 'fonts/alegreya-400.woff2', 'fonts/alegreya-700.woff2', 'fonts/alegreya-800.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(x => new Request(x, { cache: 'reload' })))).then(() => skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('duololgo') && x !== V && x !== IMG).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.pathname.includes('/api/')) return;
  if (u.host === 'ddragon.leagueoflegends.com') return e.respondWith(caches.open(IMG).then(async c => { const m = await c.match(e.request); if (m) return m; const r = await fetch(e.request.url, { mode: 'cors' }); if (r.ok) c.put(e.request, r.clone()); return r; }));
  if (u.origin !== location.origin) return;
  e.respondWith((e.request.mode === 'navigate' ? fetch(e.request) : fetch(e.request.url, { cache: 'no-cache' })).then(r => { if (r.status === 200) { const k = r.clone(); caches.open(V).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(m => m || caches.match('./'))));
});
self.addEventListener('push', e => { const d = e.data?.json() || {}; e.waitUntil(registration.showNotification(d.t || 'duoLOLGo', { body: d.b || '', icon: 'img/icon-192.png', badge: 'img/icon-192.png', tag: 'duololgo' })); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(w => w[0] ? w[0].focus() : clients.openWindow('./'))); });
