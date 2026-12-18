/* GTAll6 service worker: shell + datos cacheados; la app sigue usable sin red. */
const VERSION = "gtall6-v2";
const SHELL = [
  "/",
  "/mapa/",
  "/guias/",
  "/historia/",
  "/acerca/",
  "/offline/",
  "/manifest.webmanifest",
  "/datos/indice.json",
  "/datos/busqueda.json",
  "/img/hero-mapa.webp",
  "/geo/fondo.webp",
  "/geo/etiquetas.json",
  "/iconos/icono-192.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => Promise.allSettled(SHELL.map((url) => cache.add(new Request(url, { cache: "reload" })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navegaciones: red primero; si no hay red, lo cacheado o el inicio.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copia = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copia)).catch(() => {});
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(VERSION);
          const directa = await cache.match(req);
          if (directa) return directa;
          const ruta = url.pathname.endsWith("/") ? url.pathname : url.pathname + "/";
          return (await cache.match(ruta)) || (await cache.match("/offline/")) || (await cache.match("/")) || Response.error();
        })
    );
    return;
  }

  // Estáticos con hash: caché primero.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const copia = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copia)).catch(() => {});
            return res;
          })
      )
    );
    return;
  }

  // Datos y geodatos: red primero con respaldo en caché (y se guardan al vuelo).
  if (url.pathname.startsWith("/datos/") || url.pathname.startsWith("/geo/")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copia = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copia)).catch(() => {});
          return res;
        })
        .catch(async () => (await caches.match(req)) || Response.error())
    );
    return;
  }

  // Router de Next (payloads RSC .txt de /_next/ fuera de static): red primero, sin cachear entre builds.
  if (url.pathname.startsWith("/_next/")) {
    event.respondWith(fetch(req).catch(async () => (await caches.match(req)) || Response.error()));
    return;
  }

  // Resto del mismo origen: caché primero, luego red.
  event.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          const copia = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copia)).catch(() => {});
          return res;
        })
    )
  );
});
