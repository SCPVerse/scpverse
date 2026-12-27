// A17: hand-written service worker. tools/pages.ts fills in the version and the file list at build time.
const V = 'scpverse-__VERSION__'
const CORE = __CORE__
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())))
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('scpverse-') && x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())))
self.addEventListener('fetch', (e) => {
  const r = e.request
  const u = new URL(r.url)
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return
  // the camera detector is 19 MB and only a few people use it: never stored
  if (u.pathname.includes('/mediapipe/')) return
  // answers about a person never go into the cache
  if (u.pathname.startsWith('/api/')) return
  const keep = (res) => {
    // a page in place of a file (a code file that is gone) is never stored
    if (res.ok && (r.mode === 'navigate' || !(res.headers.get('Content-Type') || '').includes('text/html'))) {
      const copy = res.clone()
      e.waitUntil(caches.open(V).then((c) => c.put(r, copy)))
    }
    return res
  }
  // the page itself: the network first, so a new version shows at once; the copy when offline
  if (r.mode === 'navigate') return e.respondWith(fetch(r).then(keep).catch(async () => (await caches.match(r)) || caches.match('/')))
  // built files carry a hash in the name and never change
  if (/\/(assets|fonts)\//.test(u.pathname)) return e.respondWith(caches.match(r).then((c) => c || fetch(r).then(keep)))
  // data, pictures and sound: the copy now, a fresh one for next time
  e.respondWith(caches.match(r).then((c) => { const f = fetch(r).then(keep); if (c) { e.waitUntil(f.catch(() => {})); return c } return f }))
})
