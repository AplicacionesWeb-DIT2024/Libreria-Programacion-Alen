import { useCallback, useEffect, useRef, useState } from 'react';
import { getNotificacionesApi, marcarNotificacionApi, marcarTodasNotificacionesApi } from '../services/api';

const CADA = 60_000; 
const EN_LA_CAMPANA = 8; 

export const useNotificaciones = (token) => {
	const [lista, setLista] = useState([]);
	const [noLeidas, setNoLeidas] = useState(0);
	const [cargando, setCargando] = useState(true);
	const enCurso = useRef(null);

	const cargar = useCallback(async () => {
		if (!token) return;
		enCurso.current?.abort();
		const ctrl = new AbortController();
		enCurso.current = ctrl;
		try {
			const data = await getNotificacionesApi(token, { porPagina: EN_LA_CAMPANA }, ctrl.signal);
			setLista(data.notificaciones ?? []);
			setNoLeidas(data.no_leidas ?? 0);
		} catch (err) {
			if (err.name !== 'AbortError') console.error(err);
		} finally {
			if (!ctrl.signal.aborted) setCargando(false);
		}
	}, [token]);

	useEffect(() => {
		if (!token) {
			setLista([]);
			setNoLeidas(0);
			return;
		}
		cargar();

		const intervalo = setInterval(() => document.visibilityState === 'visible' && cargar(), CADA);
		const alVolver = () => document.visibilityState === 'visible' && cargar();
		document.addEventListener('visibilitychange', alVolver);

		const alMensaje = (e) => e.data?.tipo === 'notificacion-nueva' && cargar();
		navigator.serviceWorker?.addEventListener('message', alMensaje);

		window.addEventListener('notificaciones-cambiaron', cargar);

		return () => {
			clearInterval(intervalo);
			document.removeEventListener('visibilitychange', alVolver);
			navigator.serviceWorker?.removeEventListener('message', alMensaje);
			window.removeEventListener('notificaciones-cambiaron', cargar);
			enCurso.current?.abort();
		};
	}, [token, cargar]);

	const marcarLeida = useCallback(
		(id) => {
			setLista((l) => l.map((n) => (n.id === id && !n.leida ? { ...n, leida: true } : n)));
			setNoLeidas((c) => Math.max(0, c - (lista.find((n) => n.id === id && !n.leida) ? 1 : 0)));
			marcarNotificacionApi(id, token).catch(() => cargar());
		},
		[token, lista, cargar],
	);

	const marcarTodas = useCallback(() => {
		setLista((l) => l.map((n) => ({ ...n, leida: true })));
		setNoLeidas(0);
		marcarTodasNotificacionesApi(token).catch(() => cargar());
	}, [token, cargar]);

	return { lista, noLeidas, cargando, recargar: cargar, marcarLeida, marcarTodas };
};