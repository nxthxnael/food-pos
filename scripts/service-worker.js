// write-service-worker.ts fills in the two placeholders after each build
const CACHE = "food-pos-__VERSION__";
const FILES = __FILES__;

self.addEventListener("install", (event) => {
  // "reload" skips the http cache, so files from two releases never mix
  const requests = FILES.map((file) => new Request(file, { cache: "reload" }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
});

// A new release waits until every tab is closed, so it never interrupts a sale.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("food-pos-") && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      ),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  const wanted = request.mode === "navigate" ? "index.html" : request;
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(wanted))
      .then((saved) => saved ?? fetch(request)),
  );
});
