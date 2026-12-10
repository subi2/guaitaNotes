// guaitaNotes · service worker (v0.11.0) — ús sense connexió
// Guaita Apps · SPDX-License-Identifier: AGPL-3.0-only · © 2026 SBS BiM Consulting, Jordi Subirós
const CACHE = 'guaitanotes_en-0.11.0';
const SHELL = ['./', './guaitaNotes_EN.html', './manifest.webmanifest', './HLP%20guaitaNotes-help_EN.html', '../icons/icon.svg', '../icons/icon-192.png', '../icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('guaitanotes_en-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Primer la memòria cau; si no hi és, la xarxa (i la guarda). Només el mateix origen: YouTube, Dropbox i Whisper no passen per aquí.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res; }).catch(() => caches.match('./guaitaNotes_EN.html'))));
});
