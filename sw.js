/* Yule of the Damned TCG — offline shell for home-screen install.
   Bump CACHE_VERSION whenever the game ships an update. */
const CACHE_VERSION = "yule-of-the-damned-v3.0.5";
const SHELL = [
  ".",
  "index.html",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png",
  "assets-yule/logo.webp",
  "assets-yule/hero.webp",
  "assets-yule/pack.webp",
  "assets-yule/pack-newyear.webp",
  "assets-yule/back-1.webp",
  "assets-yule/back-2.webp",
  "assets-yule/back-3.webp",
  "assets-yule/back-4.webp",
  "assets-yule/coin-1.webp",
  "assets-yule/coin-2.webp",
  "assets-yule/coin-3.webp",
  "assets-yule/mat-haunted.webp",
  "assets-yule/mat-bloodmoon.webp",
  "assets-yule/mat-frostcrypt.webp",
  "assets-yule/mat-hollyrot.webp",
  "assets-yule/mat-coalblack.webp",
  "assets-mutagen/pack-wrapper.webp",
  "assets-mutagen/pack-mutations.webp",
  "assets-mutagen/pack-skills.webp",
  "assets-mutagen/pack-genesis.webp",
  "assets-mutagen/pack-apex.webp",
  "assets-mutagen/pack-godsofgold.webp",
  "assets-mutagen/pack-nuke.webp",
  "assets-yule/energy-ice.webp",
  "assets-yule/energy-blood.webp",
  "assets-yule/energy-spirit.webp",
  "assets-yule/energy-holly.webp",
  "assets-yule/energy-coal.webp"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      // Tolerant precache: one missing asset must never kill the
      // whole service worker (cache.addAll is all-or-nothing).
      .then(cache => Promise.allSettled(SHELL.map(u => cache.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  // Same-origin GETs only — Supabase auth/saves/lobby always hit network.
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      const network = fetch(event.request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then(cache => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => cached);
      // Shell first for instant launch, refresh in background.
      return cached || network;
    })
  );
});
