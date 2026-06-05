const CACHE_NAME = "avpk-helper-v1";
const urlsToCache = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/main.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

// При установке Service Worker - сохраняем файлы в кэш
self.addEventListener("install", event => {
  console.log("[SW] Установка");
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
  );
  self.skipWaiting();
});

// При активации - удаляем старые версии кэша
self.addEventListener("activate", event => {
  console.log("[SW] Активация");
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    ))
  );
  self.clients.claim();
});

// При любом запросе - сначала ищем файл в кэше, затем пробуем сеть
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request).then(networkResponse => {
        return networkResponse;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
