
const CACHE_APP = "biblia-app-v4";
const CACHE_CONTENIDO = "biblia-contenido-v1";
const CACHE_ANTERIOR = "biblia-v1";

const ARCHIVOS_ESENCIALES = [
    "./",
    "./index.html",
    "./proof.css",
    "./app.js",
    "./buscador.js",
    "./manifest.json",
    "./datos/libros.json",
    "./datos/indice-biblia.json"
];

// INSTALACIÓN
self.addEventListener("install", evento => {
    evento.waitUntil(
        (async () => {
            const cache = await caches.open(CACHE_APP);

            await cache.addAll(ARCHIVOS_ESENCIALES);

            await self.skipWaiting();
        })()
    );
});

// ACTIVACIÓN Y MIGRACIÓN DE CONTENIDOS
self.addEventListener("activate", evento => {
    evento.waitUntil(
        (async () => {

            const cacheAnterior = await caches.open(CACHE_ANTERIOR);
            const cacheContenido = await caches.open(CACHE_CONTENIDO);

            const archivos = await cacheAnterior.keys();

            for (const solicitud of archivos) {

                const url = new URL(solicitud.url);

                const esCapitulo =
                    url.pathname.includes("/datos/biblia/");

                const esGuia =
                    url.pathname.includes("/datos/guias/");

                if (esCapitulo || esGuia) {

                    const respuesta = await cacheAnterior.match(solicitud);

                    if (respuesta) {
                        await cacheContenido.put(solicitud, respuesta);
                    }
                }
            }

            // Eliminar la caché antigua después de migrar
            await caches.delete(CACHE_ANTERIOR);

            // Eliminar versiones antiguas de la aplicación
            const nombres = await caches.keys();

            await Promise.all(
                nombres
                    .filter(nombre =>
                        nombre.startsWith("biblia-app-") &&
                        nombre !== CACHE_APP
                    )
                    .map(nombre => caches.delete(nombre))
            );

            await self.clients.claim();
        })()
    );
});

// SOLICITUDES Y ALMACENAMIENTO
self.addEventListener("fetch", evento => {

    const solicitud = evento.request;

    if (solicitud.method !== "GET") return;

    const url = new URL(solicitud.url);

    if (url.origin !== self.location.origin) return;

    const esContenido =
        url.pathname.includes("/datos/biblia/") ||
        url.pathname.includes("/datos/guias/");

    evento.respondWith(
        (async () => {

            // CAPÍTULOS Y GUÍAS: CACHE-FIRST
            if (esContenido) {

                const cache = await caches.open(CACHE_CONTENIDO);

                const guardada = await cache.match(solicitud);

                if (guardada) {
                    return guardada;
                }

                const respuesta = await fetch(solicitud);

                if (respuesta.ok) {
                    await cache.put(solicitud, respuesta.clone());
                }

                return respuesta;
            }

            // ARCHIVOS DE LA APLICACIÓN: NETWORK-FIRST
            try {

                const respuesta = await fetch(solicitud);

                if (respuesta.ok) {

                    const cache = await caches.open(CACHE_APP);

                    await cache.put(solicitud, respuesta.clone());
                }

                return respuesta;

            } catch (error) {

                const guardada = await caches.match(solicitud);

                if (guardada) {
                    return guardada;
                }

                throw error;
            }
        })()
    );
});
