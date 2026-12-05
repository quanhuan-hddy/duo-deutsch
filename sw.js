// Offline cache for LernBuch. Bump VERSION whenever any file changes, so phones fetch the new files.
const VERSION = 'lernbuch-v1';
const FILES = [
  './',
  'index.html',
  'app.js',
  'data.json',
  'manifest.webmanifest',
  'fonts/fonts.css',
  'fonts/AtkinsonHyperlegible-400-latin-ext.woff2',
  'fonts/AtkinsonHyperlegible-400-latin.woff2',
  'fonts/AtkinsonHyperlegible-400i-latin-ext.woff2',
  'fonts/AtkinsonHyperlegible-400i-latin.woff2',
  'fonts/AtkinsonHyperlegible-700-latin-ext.woff2',
  'fonts/AtkinsonHyperlegible-700-latin.woff2',
  'fonts/HankenGrotesk-500-latin-ext.woff2',
  'fonts/HankenGrotesk-500-latin.woff2',
  'fonts/HankenGrotesk-700-latin-ext.woff2',
  'fonts/HankenGrotesk-700-latin.woff2',
  'fonts/HankenGrotesk-800-latin-ext.woff2',
  'fonts/HankenGrotesk-800-latin.woff2',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Cache first, so the app opens instantly and works with no connection.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit ||
      fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => req.mode === 'navigate' ? caches.match('index.html') : Response.error()))
  );
});
