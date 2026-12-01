import { desuscribirPushApi, suscribirPushApi } from '../services/api';

const CLAVE_PUBLICA = import.meta.env.VITE_VAPID_PUBLIC_KEY;

export const soportaPush = () =>
	typeof window !== 'undefined' &&
	'serviceWorker' in navigator &&
	'PushManager' in window &&
	'Notification' in window &&
	Boolean(CLAVE_PUBLICA);

export const permisoPush = () => (soportaPush() ? Notification.permission : 'no-soportado');

export const registrarServiceWorker = () => {
	if (!('serviceWorker' in navigator)) return;
	const dev = import.meta.env.DEV;
	window.addEventListener('load', () => {
		navigator.serviceWorker
			.register(dev ? '/dev-sw.js?dev-sw' : '/sw.js', { type: dev ? 'module' : 'classic', updateViaCache: 'none' })
			.catch((err) => console.error('No se pudo registrar el service worker', err));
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


const CLAVE_POSPUESTO = 'bytebooks-push-pospuesto';
const DIAS_SIN_INSISTIR = 7;

export const pospuestoHacePoco = () => {
	try {
		const cuando = Number(localStorage.getItem(CLAVE_POSPUESTO));
		return cuando > 0 && Date.now() - cuando < DIAS_SIN_INSISTIR * 24 * 60 * 60 * 1000;
	} catch {
		return false;
	}
};

export const posponerAviso = () => {
	try {
		localStorage.setItem(CLAVE_POSPUESTO, String(Date.now()));
	} catch {
	}
};

export const avisarCambioPush = () => window.dispatchEvent(new Event('push-estado'));