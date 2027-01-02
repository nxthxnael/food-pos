// write-service-worker.ts fills in the two placeholders after each build
// the scope keeps copies of the app in other folders of the same address apart
const PREFIX = `food-pos ${registration.scope} `;
const CACHE = `${PREFIX}__VERSION__`;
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
            .filter((key) => key.startsWith(PREFIX) && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      ),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  const wanted = request.mode === "navigate" ? "./" : request;
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(wanted))
      .then((saved) => saved ?? fetch(request)),
  );
});
