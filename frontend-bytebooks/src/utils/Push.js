import { desuscribirPushApi, suscribirPushApi } from '../services/api';

const CLAVE_PUBLICA = import.meta.env.VITE_VAPID_PUBLIC_KEY;
const CLAVE_PREGUNTA = 'bytebooks-push-preguntado';
const DIAS_ENTRE_PREGUNTAS = 7;

export const soportaPush = () =>
	typeof window !== 'undefined' &&
	'serviceWorker' in navigator &&
	'PushManager' in window &&
	'Notification' in window &&
	Boolean(CLAVE_PUBLICA);

export const permisoPush = () => (soportaPush() ? Notification.permission : 'no-soportado');

export const registrarServiceWorker = () => {
	if (!('serviceWorker' in navigator)) return;
	window.addEventListener('load', () => {
		navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch((err) => {
			console.error('No se pudo registrar el service worker', err);
		});
	});
};

const aBytes = (base64) => {
	const relleno = '='.repeat((4 - (base64.length % 4)) % 4);
	const normal = (base64 + relleno).replace(/-/g, '+').replace(/_/g, '/');
	return Uint8Array.from(atob(normal), (c) => c.charCodeAt(0));
};

const suscripcionActual = async () => {
	if (!soportaPush()) return null;
	const registro = await navigator.serviceWorker.ready;
	return registro.pushManager.getSubscription();
};

const enviarAlServidor = (suscripcion, token) =>
	suscribirPushApi(
		{
			...suscripcion.toJSON(),
			contentEncoding: (PushManager.supportedContentEncodings || ['aes128gcm'])[0],
		},
		token,
	);

export const estaSuscripto = async () => Boolean(await suscripcionActual());

export const activarPush = async (token) => {
	if (!soportaPush()) throw new Error('Este navegador no admite notificaciones.');

	const permiso = await Notification.requestPermission();
	if (permiso !== 'granted') return permiso;

	const registro = await navigator.serviceWorker.ready;
	const suscripcion =
		(await registro.pushManager.getSubscription()) ??
		(await registro.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: aBytes(CLAVE_PUBLICA) }));

	await enviarAlServidor(suscripcion, token);
	return 'granted';
};

export const sincronizarPush = async (token) => {
	if (permisoPush() !== 'granted') return;
	const suscripcion = await suscripcionActual();
	if (suscripcion) await enviarAlServidor(suscripcion, token);
};

export const quitarPushDeEsteDispositivo = async (token) => {
	const suscripcion = await suscripcionActual();
	if (suscripcion) await desuscribirPushApi(suscripcion.endpoint, token);
};



const preguntadoHacePoco = () => {
	try {
		const cuando = Number(localStorage.getItem(CLAVE_PREGUNTA));
		return cuando > 0 && Date.now() - cuando < DIAS_ENTRE_PREGUNTAS * 24 * 60 * 60 * 1000;
	} catch {
		return false;
	}
};


export const pedirAlPrimerClic = (token, alTerminar) => {
	if (permisoPush() !== 'default' || preguntadoHacePoco()) return () => {};

	const pedir = () => {
		dejarDeEsperar();
		try {
			localStorage.setItem(CLAVE_PREGUNTA, String(Date.now()));
		} catch {
		}
		activarPush(token)
			.catch(() => {})
			.finally(() => alTerminar?.());
	};

	const dejarDeEsperar = () => document.removeEventListener('click', pedir, true);
	document.addEventListener('click', pedir, true);
	return dejarDeEsperar;
};