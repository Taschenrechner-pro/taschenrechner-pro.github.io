const CACHE_NAME = "taschenrechner-v1";

const FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./language.js",
  "./settings.js",
  "./converter-menu.js",
  "./steps.js",
  "./equations.js",
  "./manifest.webmanifest",
  "./icon-192-1.png",
  "./icon-512-1.png"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    await cache.addAll(
      FILES.map(file =>
        new Request(
          new URL(file, self.registration.scope),
          { cache: "reload" }
        )
      )
    );

    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    for (const key of keys) {
      if (
        key.startsWith("taschenrechner-") &&
        key !== CACHE_NAME
      ) {
        await caches.delete(key);
      }
    }

    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;

  if (
    request.method !== "GET" ||
    !request.url.startsWith(self.registration.scope)
  ) {
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);

    try {
      const response = await fetch(request);

      if (response.ok) {
        try {
          await cache.put(request, response.clone());
        } catch {}
      }

      return response;

    } catch {
      const cached =
        await cache.match(request) ||
        await cache.match(request, {
          ignoreSearch: true
        });

      if (cached) return cached;

      if (request.mode === "navigate") {
        const home = await cache.match(
          new URL("./", self.registration.scope)
        );

        if (home) return home;
      }

      return Response.error();
    }
  })());
});
