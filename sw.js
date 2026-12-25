// Keeps the website itself on the device, so it opens at once and without a connection.
// It never sees the journal: that comes from your own server, at another address, which this leaves alone.
// The build fills in the version and the lists (see vite.config.ts).

const VERSION = '99f25d3518bc', SHELL = ["./","./assets/index-2v5fYY-B.css","./assets/index-MIRxrx25.js","./assets/literata-latin-wght-italic-Bm_GJfSc.woff2","./assets/literata-latin-wght-normal-DLxlUchJ.woff2","./assets/mona-sans-latin-wdth-normal-BMVx8nn_.woff2","./icon.svg","./manifest.webmanifest","./tap.js","./theme.js"], ALL = ["./assets/courier-prime-latin-400-italic-CaR7PCvg.woff2","./assets/courier-prime-latin-400-normal-BbyBr73r.woff2","./assets/courier-prime-latin-700-italic-CZikIXQl.woff2","./assets/courier-prime-latin-700-normal-D1YCjmaD.woff2","./assets/eb-garamond-cyrillic-ext-wght-italic-Ba0fXTjv.woff2","./assets/eb-garamond-cyrillic-ext-wght-normal-Bt3rCdHq.woff2","./assets/eb-garamond-cyrillic-wght-italic-Cini1BOa.woff2","./assets/eb-garamond-cyrillic-wght-normal-DBa2mnKT.woff2","./assets/eb-garamond-greek-ext-wght-italic-nvsmRjVx.woff2","./assets/eb-garamond-greek-ext-wght-normal-CW-BywWH.woff2","./assets/eb-garamond-greek-wght-italic-Dc0bJcw6.woff2","./assets/eb-garamond-greek-wght-normal-DCPER7xl.woff2","./assets/eb-garamond-latin-ext-wght-italic-CYvIfuu9.woff2","./assets/eb-garamond-latin-ext-wght-normal-B6IpcvL2.woff2","./assets/eb-garamond-latin-wght-italic-AvGrCMCN.woff2","./assets/eb-garamond-latin-wght-normal-CRpggXlh.woff2","./assets/eb-garamond-vietnamese-wght-italic-2ii8blLS.woff2","./assets/eb-garamond-vietnamese-wght-normal-DvUmmjCN.woff2","./assets/index-2v5fYY-B.css","./assets/index-MIRxrx25.js","./assets/literata-cyrillic-ext-wght-italic-DrMGjC4f.woff2","./assets/literata-cyrillic-ext-wght-normal-CGKlZYBf.woff2","./assets/literata-cyrillic-wght-italic-C2hF6zFe.woff2","./assets/literata-cyrillic-wght-normal-DLqwHbi6.woff2","./assets/literata-greek-ext-wght-italic-f6xT_0ee.woff2","./assets/literata-greek-ext-wght-normal-e3e57Shi.woff2","./assets/literata-greek-wght-italic-9BAkQpca.woff2","./assets/literata-greek-wght-normal-CO1l-giJ.woff2","./assets/literata-latin-ext-wght-italic-CC1SwlwQ.woff2","./assets/literata-latin-ext-wght-normal-BnEbWgdZ.woff2","./assets/literata-latin-wght-italic-Bm_GJfSc.woff2","./assets/literata-latin-wght-normal-DLxlUchJ.woff2","./assets/literata-vietnamese-wght-italic-LyOFdRXZ.woff2","./assets/literata-vietnamese-wght-normal-LcSrhZ7T.woff2","./assets/mona-sans-latin-ext-wdth-normal-CQ1tG6In.woff2","./assets/mona-sans-latin-wdth-normal-BMVx8nn_.woff2","./assets/mona-sans-vietnamese-wdth-normal-Rd0aZl9c.woff2","./assets/ort-wasm-simd-threaded-qh98TCA_.wasm","./assets/playwrite-gb-s-fallback-wght-normal-DOHqSF9e.woff2","./assets/worker-CbMb4hTl.js","./icon-180.png","./icon-192.png","./icon-512.png","./icon.svg","./manifest.webmanifest","./tap.js","./theme.js"];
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

/** The nudge at night. The server only ever sends one of a few fixed lines, never anything from the journal. */
self.addEventListener('push', (event) => {
  let nudge = {};
  try { nudge = event.data.json().notification ?? {}; } catch { /* a browser that wakes this up expects to see something, so it gets the plain line */ }
  const { title = 'Journal', body = 'Today is still empty. How was it?', tag = 'nudge', lang = 'en-GB' } = nudge;
  event.waitUntil(self.registration.showNotification(title, { body, tag, lang, icon: new URL('./icon-192.png', home).href }));
});

/** A tap on it brings the journal to the front, on today's page. */
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const open = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find((window) => window.url.startsWith(home));
    if (!open) return self.clients.openWindow(home);
    open.postMessage('today');
    return open.focus();
  })());
});
