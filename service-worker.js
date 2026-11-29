
/* =========================================
   ExCenArtInOS - Service Worker
========================================= */

"use strict";

const CACHE_NAME = "exos-cache-v1";

/* Core homepage resources */
const CORE_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./pwa.js",
    "./manifest.webmanifest",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];

/* Install service worker and cache homepage */
self.addEventListener("install", event => {

    event.waitUntil(

        caches.open(CACHE_NAME).then(cache => {

            return cache.addAll(CORE_FILES);

        })

    );

    self.skipWaiting();

});

/* Remove old cache versions */
self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys().then(cacheNames => {

            return Promise.all(

                cacheNames
                    .filter(name => name.startsWith("exos-cache-") &&
                                    name !== CACHE_NAME)
                    .map(name => caches.delete(name))

            );

        })

    );

    self.clients.claim();

});

/* Handle website requests */
self.addEventListener("fetch", event => {

    const request = event.request;

    /* Only handle normal GET requests */
    if (request.method !== "GET") return;

    const url = new URL(request.url);

    /* Ignore external websites and services */
    if (url.origin !== self.location.origin) return;

    /* Navigation: try network first */
    if (request.mode === "navigate") {

        event.respondWith(

            fetch(request)
                .then(response => {

                    if (response.ok) {

                        const copy = response.clone();

                        caches.open(CACHE_NAME).then(cache => {
                            cache.put(request, copy);
                        });

                    }

                    return response;

                })
                .catch(async () => {

                    return await caches.match(request) ||
                           await caches.match("./index.html") ||
                           new Response(
                               "ExCenArtInOS is unavailable offline. Open a previously visited page or reconnect to the internet.",
                               {
                                   status: 503,
                                   headers: {
                                       "Content-Type": "text/plain; charset=utf-8"
                                   }
                               }
                           );

                })

        );

        return;

    }

    /* Other same-origin resources: cache first */
    event.respondWith(

        caches.match(request).then(cachedResponse => {

            if (cachedResponse) {

                /* Refresh cache in the background */
                fetch(request).then(response => {

                    if (response.ok && response.type === "basic") {

                        caches.open(CACHE_NAME).then(cache => {
                            cache.put(request, response);
                        });

                    }

                }).catch(() => {});

                return cachedResponse;

            }

            return fetch(request).then(response => {

                if (response.ok && response.type === "basic") {

                    const copy = response.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(request, copy);
                    });

                }

                return response;

            });

        })

    );

});

/* =========================================
   End of ExCenArtInOS service worker
========================================= */
