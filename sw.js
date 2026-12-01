// Thali offline cache. Bump VERSION whenever you change index.html so phones pick up the new copy.
const VERSION = "thali-v3";
const SHELL = ["./", "./index.html", "./config.js", "./manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png", "./icons/maskable-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  // Never cache Google sign-in or Drive traffic.
  if (/(^|\.)googleapis\.com$/.test(u.hostname) && u.hostname !== "fonts.googleapis.com") return;
  if (u.hostname === "accounts.google.com") return;
  const sameOrigin = u.origin === self.location.origin;
  const font = u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com";
  if (!sameOrigin && !font) return;
  // The page and config.js: always ask the network first (skipping the browser's 10-minute cache), so edits show up straight away.
  if (sameOrigin && u.pathname.endsWith("/config.js")) {
    e.respondWith(fetch(e.request, {cache: "no-cache"}).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request)));
    return;
  }
  if (e.request.mode === "navigate") {
    // Network first for the page itself, so updates arrive; fall back to the cached copy offline.
    e.respondWith(fetch(e.request, {cache: "no-cache"}).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put("./index.html", c)); return r; })
      .catch(() => caches.match("./index.html")));
    return;
  }
  // Everything else: serve from cache, refresh in the background.
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request);
    const net = fetch(e.request).then(r => { if (r.ok || r.type === "opaque") c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
