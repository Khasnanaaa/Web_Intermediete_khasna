const CACHE_NAME = 'storyapp-v1-pwa';
const API_CACHE_NAME = 'storyapp-api-cache-v1'; 
const urlsToCache = [
    '/',
    '/index.html',
    '/styles/main.css',
    '/app.bundle.js', 
    '/manifest.json',
    // ASSET EKSTERNAL (PASTIKAN SEMUA PATH INI VALID)
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
];

// --- 1. Installation: Caching App Shell ---
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('Service Worker: Caching App Shell assets...');
            // Menambahkan .catch untuk melihat aset mana yang gagal dimuat
            return cache.addAll(urlsToCache).catch(error => {
                console.error('CRITICAL: Failed to cache required assets! Check paths in urlsToCache.', error);
            });
        })
    );
});

// --- 2. Activation: Membersihkan Cache Lama ---
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => Promise.all(
            cacheNames.map((cacheName) => {
                if (cacheName !== CACHE_NAME && cacheName !== API_CACHE_NAME) { 
                    console.log('Service Worker: Deleting old cache:', cacheName);
                    return caches.delete(cacheName);
                }
                return null;
            }),
        )),
    );
    return self.clients.claim();
});

// --- 3. Fetch: Strategi Cache Dinamis (Kriteria 3 Advance) ---
self.addEventListener('fetch', (event) => {
    // Tangani request API (Data Dinamis)
    if (event.request.url.includes('https://story-api.dicoding.dev/v1/stories')) {
        // Strategi: Network Falling Back to Cache
        event.respondWith(
            caches.open(API_CACHE_NAME).then(async (cache) => {
                try {
                    const freshResponse = await fetch(event.request);
                    // Hanya cache jika respons OK (status 200)
                    if (freshResponse.status === 200) {
                        cache.put(event.request, freshResponse.clone());
                    }
                    return freshResponse;
                } catch (error) {
                    // Jika gagal (offline), ambil dari cache
                    const cachedResponse = await cache.match(event.request);
                    if (cachedResponse) {
                        return cachedResponse;
                    }
                    // Jika tidak ada di cache, kirim pesan error atau fallback
                    return new Response('Data tidak tersedia saat offline.', {
                        headers: { 'Content-Type': 'text/plain' },
                        status: 503,
                        statusText: 'Service Unavailable (Offline)'
                    });
                }
            }),
        );
        return;
    }
    
    // Strategi App Shell: Cache First
    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            if (cachedResponse) {
                return cachedResponse;
            }
            return fetch(event.request);
        }),
    );
});


// --- 4. Push Notification & Click (Tetap Sama) ---
self.addEventListener('push', (event) => {
// ...
});
self.addEventListener('notificationclick', (event) => {
// ...
});