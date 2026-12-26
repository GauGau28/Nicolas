/* Réseau d’abord, copie locale si le réseau manque ou traîne. */
const V = '2ce519e5', C = 'youki-' + V, FILES = ['./', 'index.html', 'supabase.js', 'config.js', 'data.js', 'art.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => Promise.all(FILES.map(f => fetch(f, { cache: 'reload' }).then(r => r.ok && c.put(new URL(f, location).href, r)))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('youki-') && k !== C && k !== 'youki-polices').map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(caches.open('youki-polices').then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; })));
  if (u.origin !== location.origin) return;
  const k = u.origin + u.pathname;
  e.respondWith(caches.open(C).then(async c => {
    const v = u.searchParams.get('v'), net = fetch(e.request, { cache: 'no-cache' });
    if (v && v !== V) return net;
    net.catch(() => {});
    const slow = new Promise(r => setTimeout(r, 3500));
    try { const r = await Promise.race([net, slow]); if (r) return r; } catch {}
    return (await c.match(k)) || net;
  }));
});
