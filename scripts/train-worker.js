// The export supplies a content-addressed file list. Installation is atomic.
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      await cache.addAll(
        files.map(
          ([path, integrity]) =>
            new Request(path, { integrity, cache: "reload" }),
        ),
      );
      await self.skipWaiting();
    })(),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith("train-lab-") && name !== version)
          await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("message", (event) => {
  if (event.data !== "check") return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      const paths = new Set(
        (await cache.keys()).map((req) => new URL(req.url).pathname),
      );
      event.ports[0].postMessage(files.every(([path]) => paths.has(path)));
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (
    event.request.method !== "GET" ||
    url.origin !== self.location.origin ||
    !files.some(([path]) => path === url.pathname)
  )
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(version);
      return (await cache.match(url.pathname)) || fetch(event.request);
    })(),
  );
});
