/* «Амбар» — offline-first service worker. Bump CACHE_VERSION on every deploy. */
const CACHE_VERSION = "ambarn-v2.1.0";
const APP_SHELL = [
  "./",
  "./index.html",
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

  // Offline-first for the application shell: the page opens instantly from cache
  // without waiting for the network. Updates arrive via a new CACHE_VERSION.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_VERSION);
        const cached = (await cache.match("./index.html")) || (await cache.match("./"));
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response && response.ok) await cache.put("./index.html", response.clone());
          return response;
        } catch (error) {
          return new Response(
            '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Амбар</title><body style="font-family:system-ui;padding:24px;text-align:center"><h1>Амбар</h1><p>Пока нет связи. Откройте приложение ещё раз после первого запуска с интернетом.</p></body></html>',
            { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
          );
        }
      })()
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && response.ok) await cache.put(request, response.clone());
        return response;
      } catch (error) {
        return new Response("", { status: 504, statusText: "Offline" });
      }
    })()
  );
});
