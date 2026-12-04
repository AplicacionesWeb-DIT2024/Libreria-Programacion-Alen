import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { agregarDeseadoApi, getDeseadosApi, quitarDeseadoApi } from '../services/api';
import { normalizarLibro } from '../utils/libros';

const DeseadosContext = createContext(null);

export const DeseadosProvider = ({ children }) => {
	const { usuario, token } = useAuth();
	const mostrarToast = useToast();

	const [items, setItems] = useState([]);
	const [cargando, setCargando] = useState(false);

	const enCurso = useRef(new Set());
	const yaCargo = useRef(false);


	const cargar = useCallback(
		async (signal) => {
			if (!token) return;
			if (!yaCargo.current) setCargando(true);

			try {
				const datos = await getDeseadosApi(token, signal);
				if (enCurso.current.size === 0) {
					setItems(datos.items.map(normalizarLibro));
				}
				yaCargo.current = true;
			} catch (err) {
				if (err.name !== 'AbortError' && err.status !== 401 && !yaCargo.current) {
					mostrarToast('No pudimos cargar su lista de deseados.', { tipo: 'error' });
				}
			} finally {
				if (!signal?.aborted) setCargando(false);
			}
		},
		[token],
	);

	useEffect(() => {
		yaCargo.current = false;

		if (!usuario) {
			setItems([]);
			return;
		}

		const control = new AbortController();
		cargar(control.signal);
		return () => control.abort();
	}, [usuario?.id]);

	useEffect(() => {
		if (!usuario) return;

		const alVolver = () => {
			if (document.visibilityState === 'visible') cargar();
		};
		document.addEventListener('visibilitychange', alVolver);
		return () => document.removeEventListener('visibilitychange', alVolver);
	}, [usuario, cargar]);

	const ids = useMemo(() => new Set(items.map((i) => i.id)), [items]);
	const esDeseado = (libroId) => ids.has(libroId);

	
	const alternar = async (libro) => {
		if (!usuario || enCurso.current.has(libro.id)) return;
		enCurso.current.add(libro.id);

		const estaba = ids.has(libro.id);

		setItems((prev) =>
			estaba
				? prev.filter((i) => i.id !== libro.id)
				: [{ ...libro, disponible: true, agregado_en: new Date().toISOString() }, ...prev],
		);

		try {
			if (estaba) {
				await quitarDeseadoApi(libro.id, token);
				mostrarToast('Se quitó de su lista de deseados.');
			} else {
				const datos = await agregarDeseadoApi(libro.id, token);

				const delServidor = datos.items.find((i) => i.id === libro.id);
				if (delServidor) {
					const real = normalizarLibro(delServidor);
					setItems((prev) => prev.map((i) => (i.id === libro.id ? real : i)));
				}
				mostrarToast('Se agregó a su lista de deseados.');
			}
		} catch (err) {
			setItems((prev) =>
				estaba ? [libro, ...prev.filter((i) => i.id !== libro.id)] : prev.filter((i) => i.id !== libro.id),
			);
			if (err.status !== 401) {
				mostrarToast(err.message ?? 'No se pudo actualizar la lista de deseados.', { tipo: 'error' });
			}
		} finally {
			enCurso.current.delete(libro.id);
		}
	};

	return (
		<DeseadosContext.Provider
			value={{ items, cantidad: items.length, cargando, esDeseado, alternar, recargar: cargar }}
		>
			{children}
		</DeseadosContext.Provider>
	);
};

export const useDeseados = () => {
	const ctx = useContext(DeseadosContext);
	if (!ctx) throw new Error('useDeseados tiene que usarse dentro de <DeseadosProvider>');
	return ctx;
};