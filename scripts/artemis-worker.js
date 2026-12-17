// The export supplies a hash for each file. The cache belongs to the Artemis simulations.
const prefix = 'artemis-queue-';
const urls = files.map(([file]) => new URL(file, self.registration.scope).href);

async function save() {
  const cache = await caches.open(version);
  await cache.addAll(urls.map((url, i) => new Request(url, { cache: 'reload', integrity: files[i][1] })));
}

self.addEventListener('install', event => {
  event.waitUntil(save().then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    }
  })());
});
self.addEventListener('message', event => {
  const [port] = event.ports;
  if (!port) return;
  event.waitUntil((async () => {
    try {
      if (event.data === 'repair') await save();
      const cache = await caches.open(version);
      const checks = await Promise.all(urls.map(async (url, i) => {
        const response = await cache.match(url);
        if (!response?.ok) return false;
        const type = response.headers.get('content-type') || '';
        if (!type.includes(url.endsWith('.html') ? 'text/html' : url.endsWith('.css') ? 'text/css' : 'javascript')) return false;
        const hash = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
        return files[i][1] === 'sha256-' + btoa(String.fromCharCode(...new Uint8Array(hash)));
      }));
      port.postMessage(checks.every(Boolean));
    } catch {
      port.postMessage(false);
    }
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  url.hash = '';
  const key = url.href === self.registration.scope ? urls[0] : url.href;
  if (urls.includes(key)) {
    event.respondWith(caches.open(version).then(async cache =>
      (await cache.match(key)) || fetch(event.request)));
  }
});
