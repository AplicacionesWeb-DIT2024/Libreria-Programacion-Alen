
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