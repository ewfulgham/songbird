/* Service worker: keeps the player app's files on the device so it opens
   fast and still loads with a weak signal. It always tries the network
   first (so updates arrive), and falls back to the saved copy. Game data
   itself is not cached here; it comes live from the room. */
var CACHE = "songbird-player-v4";
var SHELL = [
  "player.html", "manifest.webmanifest",
  "css/fonts.css", "css/app.css", "css/sheets.css", "css/player.css",
  "data/country.js", "data/characters.js",
  "js/core.js", "js/sheet.js", "js/sync.js", "js/firebase.js", "js/firebase-config.js", "js/player.js",
  "js/vendor/firebase-app-compat.js", "js/vendor/firebase-auth-compat.js", "js/vendor/firebase-database-compat.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin) return;   // live game data and other sites: straight to the network
  var path = u.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (SHELL.indexOf(path) < 0 && path !== "") return;                              // only the player app's own files
  e.respondWith(fetch(e.request).then(function (r) {
    if (r && r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
