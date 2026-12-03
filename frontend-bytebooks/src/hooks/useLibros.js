import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizarLibro } from '../utils/libros';
import { getLibros } from '../services/api';

const CADA_CUANTO = 5 * 60 * 1000; 

export const useLibros = () => {
	const [libros, setLibros] = useState([]);
	const [cargando, setCargando] = useState(true);
	const [error, setError] = useState(null);
	const enCurso = useRef(false);

	const cargar = useCallback(async (signal, { silencioso = false } = {}) => {
		if (silencioso && (enCurso.current || !navigator.onLine)) return;
		enCurso.current = true;

		if (!silencioso) {
			setCargando(true);
			setError(null);
		}
		try {
			const lista = await getLibros(signal);
			setLibros(lista.map(normalizarLibro));
			setError(null);
		} catch (e) {
			if (e.name !== 'AbortError' && !silencioso) {
				console.error('Error al traer los libros:', e);
				setError('No pudimos cargar los libros. Revise su conexión e intente de nuevo.');
			}
		} finally {
			enCurso.current = false;
			if (!signal?.aborted && !silencioso) setCargando(false);
		}
	}, []);

	useEffect(() => {
		const controller = new AbortController();
		cargar(controller.signal);
		return () => controller.abort();
	}, [cargar]);

	useEffect(() => {
		const alVolver = () => {
			if (document.visibilityState === 'visible') cargar(undefined, { silencioso: true });
		};
		document.addEventListener('visibilitychange', alVolver);
		return () => document.removeEventListener('visibilitychange', alVolver);
	}, [cargar]);

	useEffect(() => {
		const intervalo = setInterval(() => {
			if (document.visibilityState === 'visible') cargar(undefined, { silencioso: true });
		}, CADA_CUANTO);
		return () => clearInterval(intervalo);
	}, [cargar]);

	useEffect(() => {
		const alMensaje = (e) => {
			if (e.data?.tipo === 'notificacion-nueva') cargar(undefined, { silencioso: true });
		};
		navigator.serviceWorker?.addEventListener('message', alMensaje);
		return () => navigator.serviceWorker?.removeEventListener('message', alMensaje);
	}, [cargar]);

	return { libros, cargando, error, reintentar: () => cargar() };
};