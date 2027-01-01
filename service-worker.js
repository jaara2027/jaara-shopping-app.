const CACHE_NAME = "jaara-pwa-v91";
const APP_FILES = [
  "./",
  "./index.html",
  "./policies.html",
  "./admin.html",
  "./admin.js",
  "./supabase-config.js",
  "./style.css",
  "./app.js",
  "./products.js",
  "./manifest.json",
  "./assets/logo.png",
  "./assets/icon-32.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-180.png",
  "./assets/floral-dress.jpg",
  "./assets/track-pant-dark-grey.jpg",
  "./assets/track-pant-navy-blue.jpg",
  "./assets/polo-shirt-pink.jpg",
  "./assets/polo-shirt-navy-blue.jpg",
  "./assets/polo-shirt-grey.jpg",
  "./assets/polo-shirt-blue.jpg",
  "./assets/polo-shirt-maroon.jpg",
  "./assets/pattern-zip-shirt-black-grey.jpg",
  "./assets/pattern-zip-shirt-red.jpg",
  "./assets/pattern-zip-shirt-blue.jpg",
  "./assets/pattern-zip-shirt-beige.jpg",
  "./assets/textured-tshirt-dark-grey.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // e.g. Google Fonts: let the browser handle it

  // Pages: network-first so customers always get the latest shop,
  // falling back to the cached page when offline.
  if (request.mode === "navigate") {
    // Cache each page under its own path so visiting policies.html
    // never overwrites the cached shop front page.
    const cacheKey = url.pathname.endsWith("/policies.html") ? "./policies.html"
      : url.pathname.endsWith("/admin.html") ? "./admin.html"
      : "./index.html";
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy));
          }
          return response;
        })
        // Offline: serve that page's own cache; only the shop front
        // page falls back to index.html (admin must not turn into shop).
        .catch(() => caches.match(cacheKey).then((hit) =>
          hit || (cacheKey === "./index.html" ? caches.match("./index.html") : Response.error())))
    );
    return;
  }

  // Code/style: network-first so fixes reach phones immediately
  // (stale app.js/style.css caused old Coming Soon text).
  if (/\.(?:js|css)$/.test(url.pathname)) {
    event.respondWith(fetch(request).then((response)=>{if(response&&response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(c=>c.put(request,copy));}return response;}).catch(()=>caches.match(request)));
    return;
  }
  // Other static files: cache-first, refreshed in background.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
