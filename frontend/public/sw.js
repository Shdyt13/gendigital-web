// Minimal service worker untuk mengaktifkan fitur Install Shortcut (PWA)
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', () => {
  // Pass-through network default agar data CMS selalu segar
});
