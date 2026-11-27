// ===== SERVICE WORKER =====
// Network-first para os ficheiros do Hub; cache serve de fallback offline.
// Só trata pedidos dentro do scope do Hub (as outras apps e o Supabase ficam de fora).
const CACHE = 'hub-v1';
const ASSETS = [
    './',
    'index.html',
    'manifest.json',
    'css/style.css',
    'js/supabase.js',
    'js/apps.js',
    'js/auth.js',
    'js/app.js',
    'icons/icon.svg',
    'icons/icon-180.png',
    'icons/icon-192.png',
    'icons/icon-512.png'
];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(k => k.startsWith('hub-') && k !== CACHE).map(k => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (e) => {
    const url = new URL(e.request.url);
    if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;

    e.respondWith(
        fetch(e.request)
            .then(res => {
                const copy = res.clone();
                caches.open(CACHE).then(c => c.put(e.request, copy));
                return res;
            })
            .catch(() => caches.match(e.request))
    );
});
