/* Service worker for «Амбар». Bump CACHE_VERSION when deploying new assets. */
const CACHE_VERSION = "ambarn-v2.0.0";
const APP_SHELL = [
  "./",
  "./index.html",
  "./css/styles.css",
  "./js/app.js",
  "./js/calc.js",
  "./js/store.js",
  "./fonts/pixelify-sans-cyrillic.woff2",
  "./fonts/pixelify-sans-latin-ext.woff2",
  "./fonts/pixelify-sans-latin.woff2",
  "./manifest.webmanifest",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-32.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigations: try the network first so a newly deployed version is picked up,
  // and fall back to the cached shell when the iPhone is offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request, { cache: "no-cache" })
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put("./index.html", copy));
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_VERSION);
          return (
            (await cache.match("./index.html")) ||
            (await cache.match("./")) ||
            new Response("<h1>Амбар</h1><p>Нет соединения. Откройте приложение ещё раз.</p>", {
              status: 503,
              headers: { "Content-Type": "text/html; charset=utf-8" }
            })
          );
        })
    );
    return;
  }

  // Static assets: network first so updates apply immediately, with an offline cache fallback.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => (await caches.match(request)) || new Response("", { status: 504, statusText: "Offline" }))
  );
});
