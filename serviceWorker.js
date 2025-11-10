// Service Worker for Prophetic Lineage PWA
const CACHE_NAME = 'prophetic-lineage-v1';

// List of files to cache (all core assets for offline use)
const urlsToCache = [
    '/',
    '/index.html',
    '/manifest.json',
    // External resources needed for the app to function
    'https://cdn.tailwindcss.com',
    'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap',
    'https://fonts.gstatic.com/s/amiri/v27/IDhmsHjQeY76hE3p7R0.woff2', // Example Amiri font file (may vary)
    'https://placehold.co/192x192/795548/ffffff?text=NP', // Icon Placeholder
    'https://placehold.co/512x512/795548/ffffff?text=NP'  // Icon Placeholder
];

/**
 * Event listener for the 'install' event.
 * Caches all static assets.
 */
self.addEventListener('install', event => {
    // Perform install steps
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Opened cache and pre-cached static assets');
                // Use a non-blocking request for external URLs that might fail
                const successfulCaches = urlsToCache.map(url => {
                    return cache.add(url).catch(error => {
                        // Log errors for external resources but don't fail the whole install
                        console.warn(`Could not cache external resource: ${url}`, error);
                    });
                });
                return Promise.all(successfulCaches);
            })
    );
});

/**
 * Event listener for the 'fetch' event.
 * Uses a Cache-First strategy for assets.
 */
self.addEventListener('fetch', event => {
    // Check if request is for one of the main assets
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Cache hit - return response
                if (response) {
                    return response;
                }
                // No cache hit - fetch from network
                return fetch(event.request).catch(() => {
                    // Fallback for network failure (useful for specific pages if cached)
                    // Since all content is in index.html, this is less critical.
                    console.log('Network request failed and no cache match.');
                });
            })
    );
});

/**
 * Event listener for the 'activate' event.
 * Cleans up old caches.
 */
self.addEventListener('activate', event => {
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        return caches.delete(cacheName); // Delete old caches
                    }
                })
            );
        })
    );
    // Claim control of clients right away (critical for PWA)
    return self.clients.claim();
});

