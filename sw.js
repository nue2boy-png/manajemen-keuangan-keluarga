// Service Worker - Keuangan Keluarga (App Shell v1)
const NAMA_CACHE = 'keuangan-keluarga-shell-v2';
const ASET_SHELL = ['./', './index.html', './manifest.json', './icon.svg'];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(NAMA_CACHE).then(function(cache) {
      return cache.addAll(ASET_SHELL);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(daftar) {
      return Promise.all(
        daftar
          .filter(function(k) { return k !== NAMA_CACHE; })
          .map(function(k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function(event) {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Wajib Network-Only untuk API Google Apps Script, AI, dan Telegram
  if (
    url.origin !== self.location.origin ||
    url.hostname.indexOf('script.google.com') !== -1 ||
    url.hostname.indexOf('script.googleusercontent.com') !== -1 ||
    url.hostname.indexOf('generativelanguage.googleapis.com') !== -1 ||
    url.hostname.indexOf('api.telegram.org') !== -1
  ) {
    return;
  }

  event.respondWith(
    caches.match(req).then(function(cached) {
      const fetchBaru = fetch(req)
        .then(function(resp) {
          if (resp && resp.status === 200 && resp.type === 'basic') {
            const salinan = resp.clone();
            caches.open(NAMA_CACHE).then(function(cache) { cache.put(req, salinan); });
          }
          return resp;
        })
        .catch(function() { return cached; });
      return cached || fetchBaru;
    })
  );
});
