/* App-shell cache. 0e8bb691fc is replaced at build time so each deploy gets its own cache. */
const CACHE = "caddie-0e8bb691fc";
const SHELL = ["./", "./index.html", "./main-tncta8s9.js", "./app-0234f4e5.css"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== "caddie-tiles" && k.startsWith("caddie-")).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  // Satellite tiles: keep every tile seen (and every tile saved by a course preview) for offline play.
  if (e.request.method === "GET" && u.hostname === "server.arcgisonline.com" && u.pathname.includes("/tile/")) {
    e.respondWith(caches.open("caddie-tiles").then((c) => c.match(e.request, { ignoreVary: true }).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok || r.type === "opaque") c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (e.request.method !== "GET" || u.origin !== self.location.origin) return; // data APIs go straight to the network
  // The page itself: newest from the network when there is signal, the saved copy when there isn't.
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) caches.open(CACHE).then((c) => c.put("./index.html", r.clone())); return r; }).catch(() => caches.match("./index.html").then((hit) => hit || caches.match("./"))));
    return;
  }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) caches.open(CACHE).then((c) => c.put(e.request, r.clone())); return r; })));
});
