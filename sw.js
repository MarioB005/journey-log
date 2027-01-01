// Journey Log — keeps the app on the iPad so it opens with no connection
const C = 'jl-v69';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'manifest.json', 'icon.png', 'pdf.js', 'help.html']))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\.mp4($|\?)/.test(e.request.url)) return;   // training videos stream straight from the server (not kept on the iPad)
  // network first (gets updates), the saved copy when offline
  e.respondWith(fetch(e.request).then(r => { if (r.ok && r.type === 'basic') { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } else if (!r.ok) return caches.match(e.request).then(m => m || r); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
