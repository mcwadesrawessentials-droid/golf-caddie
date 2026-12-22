/* App-shell cache. 4ef365ecf3 is replaced at build time so each deploy gets its own cache. */
const CACHE = "caddie-4ef365ecf3";
const SHELL = ["./", "./index.html", "./main-7vpf29jy.js", "./app-e5596fb6.css"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k.startsWith("caddie-")).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin) return; // data APIs go straight to the network
  // The page itself: newest from the network when there is signal, the saved copy when there isn't.
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) caches.open(CACHE).then((c) => c.put("./index.html", r.clone())); return r; }).catch(() => caches.match("./index.html").then((hit) => hit || caches.match("./"))));
    return;
  }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) caches.open(CACHE).then((c) => c.put(e.request, r.clone())); return r; })));
});
