/* =====================================================================
   Service worker «Электроосмотр»
   Кэширует оболочку приложения и локальные библиотеки, чтобы приложение
   открывалось без интернета (щитовая, подвал, плохая связь).

   Обновление: если поменяли файлы в vendor/ или иконки — поднимите
   версию кэша ниже (v1 → v2). Сама страница обновляется автоматически.
   ===================================================================== */

const CACHE = 'electroosmotr-offline-v10';

const SHELL = [
    './',
    './index.html',
    './akt.html',
    './manifest.webmanifest',
    './icons/favicon.png',
    './icons/icon-192.png',
    './icons/icon-512.png',
    './icons/maskable-512.png',
    './icons/apple-touch-icon.png',
    './vendor/jszip.min.js',
    './vendor/xlsx.full.min.js'
];

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE).then(async cache => {
        await cache.addAll(SHELL.map(url => new Request(url, { cache: 'reload' })));
        await self.skipWaiting();
    }));
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        for (const key of await caches.keys()) {
            if (key.startsWith('electroosmotr-offline-v') && key !== CACHE) await caches.delete(key);
        }
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        const hit = await cache.match(request, { ignoreSearch: true });
        return hit || fetch(request);
    })());
});
