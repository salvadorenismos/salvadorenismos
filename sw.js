/* Service worker: keeps the app working with no signal.
   Bump CACHE when you publish changes, so phones pick them up. */
const CACHE = "salvadorenismos-v103";
const ASSETS = [
  "./",
  "index.html",
  "glossary.html",
  "voseo.html",
  "indigenous-roots.html",
  "practice.html",
  "market-game.html",
  "pupusa-game.html",
  "backdrop.png",
  "backdrop_playa.png",
  "manifest.webmanifest",
  "icons/favicon.png",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); })
    .then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* Serve from cache first — instant, and works offline. Refresh in the
   background so the next open has the newest version. */
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      const net = fetch(e.request).then(function (res) {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
