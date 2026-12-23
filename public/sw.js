// Early versions of this site shipped a cache-first service worker. Nothing
// registers it any more. This replacement clears its cache and removes it from
// browsers that still have it, so they stop seeing old pages.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.map((name) => caches.delete(name))))
      .then(() => self.registration.unregister()),
  );
});
