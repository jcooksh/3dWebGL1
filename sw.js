// Keeps the website itself on the device, so it opens at once and without a connection.
// It never sees the journal: that comes from your own server, at another address, which this leaves alone.
// The build fills in the version and the lists (see vite.config.ts).

const VERSION = 'c81306fd2c31', SHELL = ["./","./assets/index-BY2JwnuT.js","./assets/index-BtLh736x.css","./assets/literata-latin-wght-italic-Bm_GJfSc.woff2","./assets/literata-latin-wght-normal-DLxlUchJ.woff2","./assets/mona-sans-latin-wdth-normal-BMVx8nn_.woff2","./icon.svg","./manifest.webmanifest","./tap.js","./theme.js"], ALL = ["./assets/index-BY2JwnuT.js","./assets/index-BtLh736x.css","./assets/literata-cyrillic-ext-wght-italic-DrMGjC4f.woff2","./assets/literata-cyrillic-ext-wght-normal-CGKlZYBf.woff2","./assets/literata-cyrillic-wght-italic-C2hF6zFe.woff2","./assets/literata-cyrillic-wght-normal-DLqwHbi6.woff2","./assets/literata-greek-ext-wght-italic-f6xT_0ee.woff2","./assets/literata-greek-ext-wght-normal-e3e57Shi.woff2","./assets/literata-greek-wght-italic-9BAkQpca.woff2","./assets/literata-greek-wght-normal-CO1l-giJ.woff2","./assets/literata-latin-ext-wght-italic-CC1SwlwQ.woff2","./assets/literata-latin-ext-wght-normal-BnEbWgdZ.woff2","./assets/literata-latin-wght-italic-Bm_GJfSc.woff2","./assets/literata-latin-wght-normal-DLxlUchJ.woff2","./assets/literata-vietnamese-wght-italic-LyOFdRXZ.woff2","./assets/literata-vietnamese-wght-normal-LcSrhZ7T.woff2","./assets/mona-sans-latin-ext-wdth-normal-CQ1tG6In.woff2","./assets/mona-sans-latin-wdth-normal-BMVx8nn_.woff2","./assets/mona-sans-vietnamese-wdth-normal-Rd0aZl9c.woff2","./assets/ort-wasm-simd-threaded-qh98TCA_.wasm","./assets/worker-DcsaT8XO.js","./icon-180.png","./icon-192.png","./icon-512.png","./icon.svg","./manifest.webmanifest","./tap.js","./theme.js"];
const shelf = `journal-site-${VERSION}`, extras = 'journal-extras';
const home = new URL('./', location).href;

self.addEventListener('install', (event) => {
  // Straight from the network: a page kept by the browser from ten minutes ago could belong to the version before.
  event.waitUntil(caches.open(shelf).then((cache) => cache.addAll(SHELL.map((path) => new Request(path, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith('journal-site-') && name !== shelf) await caches.delete(name);
    const cache = await caches.open(extras), wanted = new Set(ALL.map((path) => new URL(path, location).href));
    for (const request of await cache.keys()) if (!wanted.has(request.url)) await cache.delete(request);
    await self.clients.claim();
  })());
});

/** The page comes from the network if that answers soon, so a new version shows straight away. */
async function page(request) {
  const kept = () => caches.match(home, { cacheName: shelf });
  try {
    const reply = await fetch(request, { signal: AbortSignal.timeout(3000) });
    return reply.ok ? reply : ((await kept()) ?? reply);
  } catch (error) {
    const copy = await kept();
    if (copy) return copy;
    throw error;
  }
}

/** Everything else has its version in its name, so the copy on the device is always the right one. */
async function part(request) {
  const url = request.url.split(/[?#]/)[0], kept = await caches.match(url);
  if (kept) return kept;
  const reply = await fetch(request);
  if (reply.status === 200 && ALL.some((path) => new URL(path, location).href === url)) {
    const copy = reply.clone();
    void caches.open(extras).then((cache) => cache.put(url, copy)).catch(() => {});
  }
  return reply;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(home)) return;
  event.respondWith(request.mode === 'navigate' ? page(request) : part(request));
});
