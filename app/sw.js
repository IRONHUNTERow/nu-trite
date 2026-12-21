// Keeps the whole app (all but the dish photos, see below) for use without a connection. FILES and the version are filled in by build.sh.
// A new version takes over the next time the app is opened, so an open page never mixes old and new files.
const V = 'nu-trite-78a32ac411', FILES = ["./", "app/ai-LXPAYYBD.js", "app/chunk-65IB77PE.js", "app/chunk-AQQV77F2.js", "app/chunk-NEJSZOZX.js", "app/fire-DNNP7OPC.js", "app/main.js", "app/scan-JU4OTGSS.js", "app/src-GIBXRD57.js", "app/zxing_reader-ISVWHEVV.wasm", "data/foods.json", "data/menus.json", "data/nb.json", "data/packs.json", "data/prices.json", "data/recipes.json", "fonts/barlow_condensed_bold.woff2", "fonts/barlow_condensed_semibold.woff2", "fonts/instrument_sans_bold.woff2", "fonts/instrument_sans_medium.woff2", "fonts/instrument_sans_regular.woff2", "fonts/instrument_sans_semibold.woff2", "fonts/jetbrains_mono_medium.woff2", "fonts/jetbrains_mono_semibold.woff2", "icon-180.png", "icon-192.png", "icon-512.png", "icon-mask.png", "manifest.webmanifest", "style.css"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('nu-trite-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  // Pack photos of ingredients come from Open Food Facts: kept once seen, so they show without a connection too.
  if (u.hostname === 'images.openfoodfacts.org') { e.respondWith(caches.open('packs-1').then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok || n.type === 'opaque') c.put(e.request, n.clone()); return n })))); return; }
  if (u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  // The receipt reader is large: fetched the first time a receipt is read, then kept across versions.
  if (u.pathname.includes('/ocr/')) { e.respondWith(caches.open('ocr-1').then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()); return n })))); return; }
  // Dish photos are many and large: fetched when first shown, then kept across versions.
  if (u.pathname.includes('/dishes/')) { e.respondWith(caches.open('dishes-1').then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()); return n })))); return; }
  if (e.request.mode === 'navigate' && /\/(index\.html)?$/.test(u.pathname)) { e.respondWith(fetch(e.request).catch(() => caches.match('./'))); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
