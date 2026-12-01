import { clientsClaim } from 'workbox-core';
import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst, NetworkFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';

const API = new URL(import.meta.env.VITE_API_URL, self.location.origin).href;
const DIA = 24 * 60 * 60;

self.skipWaiting();
clientsClaim();

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

registerRoute(
	({ request }) => request.mode === 'navigate',
	async ({ request }) => {
		try {
			return await fetch(request);
		} catch {
			return (await matchPrecache('/index.html')) ?? Response.error();
		}
	},
);

const esApi = (url) => url.href.startsWith(API);
const conSesion = (request) => request.headers.has('Authorization');

registerRoute(
	({ url, request }) => esApi(url) && !conSesion(request),
	new NetworkFirst({
		cacheName: 'bytebooks-catalogo',
		plugins: [
			new CacheableResponsePlugin({ statuses: [200] }),
			new ExpirationPlugin({ maxEntries: 80, maxAgeSeconds: 14 * DIA }),
		],
	}),
);

registerRoute(
	({ url, request }) => esApi(url) && conSesion(request),
	new NetworkFirst({
		cacheName: 'bytebooks-privado',
		plugins: [
			new CacheableResponsePlugin({ statuses: [200] }),
			new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 7 * DIA }),
		],
	}),
);

registerRoute(
	({ url }) => url.hostname === 'res.cloudinary.com',
	new CacheFirst({
		cacheName: 'bytebooks-imagenes',
		plugins: [
			new CacheableResponsePlugin({ statuses: [0, 200] }),
			new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 30 * DIA, purgeOnQuotaError: true }),
		],
	}),
);

registerRoute(
	({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
	new StaleWhileRevalidate({
		cacheName: 'bytebooks-fuentes',
		plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
	}),
);


self.addEventListener('push', (event) => {
	let datos = {};
	try {
		datos = event.data ? event.data.json() : {};
	} catch {
		datos = { title: 'ByteBooks', body: event.data?.text() ?? '' };
	}

	const mostrar = self.registration.showNotification(datos.title || 'ByteBooks', {
		body: datos.body || '',
		icon: datos.icon || '/logo-192.png',
		badge: datos.badge || '/logo-192.png',
		image: datos.image,
		tag: datos.tag,
		renotify: Boolean(datos.tag),
		data: datos.data || {},
	});

	const avisarPestanias = self.clients
		.matchAll({ type: 'window', includeUncontrolled: true })
		.then((pestanias) => pestanias.forEach((p) => p.postMessage({ tipo: 'notificacion-nueva' })));

	event.waitUntil(Promise.all([mostrar, avisarPestanias]));
});

self.addEventListener('notificationclick', (event) => {
	event.notification.close();
	const destino = new URL(event.notification.data?.url || '/', self.location.origin).href;

	event.waitUntil(
		self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((pestanias) => {
			const abierta = pestanias.find((p) => new URL(p.url).origin === self.location.origin);
			if (abierta) {
				return abierta.focus().then((p) => p.navigate(destino));
			}
			return self.clients.openWindow(destino);
		}),
	);
});

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));