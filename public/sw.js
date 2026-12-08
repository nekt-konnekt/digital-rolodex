// Lets saved contacts open without a signal. Only the signed-in person's own contact data is kept,
// and the page empties these caches when they sign out or delete their data.
const SHELL = "introdex-offline-v1";
const isData = (url) => url.pathname === "/api/contacts" || url.pathname === "/api/onboarding" || /^\/api\/contacts\/[0-9a-f-]{36}\/photo$/i.test(url.pathname);

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil((async () => {
  // Drop the copy kept under the product's old name.
  await caches.delete("rolodex-offline-v1");
  await self.clients.claim();
})()));

async function networkFirst(request, key) {
  const cache = await caches.open(SHELL);
  try {
    const response = await fetch(request);
    if (response.ok && !response.redirected) await cache.put(key, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(key);
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(caches.open(SHELL).then(async (cache) => {
      const hit = await cache.match(request);
      if (hit) return hit;
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    }));
  } else if (request.mode === "navigate" && url.pathname === "/app") {
    event.respondWith(networkFirst(request, new Request(url.origin + "/app")));
  } else if (isData(url)) {
    event.respondWith(networkFirst(request, new Request(url.origin + url.pathname)));
  }
});
