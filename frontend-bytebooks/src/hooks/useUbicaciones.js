import { useEffect, useState } from 'react';
import { getLocalidadesApi, getProvinciasApi } from '../services/api';

const cache = new Map();

const cargar = (clave, pedir) => {
	if (!cache.has(clave)) {
		const promesa = pedir().catch((err) => {
			cache.delete(clave); 
			throw err;
		});
		cache.set(clave, promesa);
	}
	return cache.get(clave);
};

const useLista = (clave, pedir) => {
	const [estado, setEstado] = useState({ lista: [], cargando: Boolean(clave), error: '' });
	const [intento, setIntento] = useState(0);

	useEffect(() => {
		if (!clave) {
			setEstado({ lista: [], cargando: false, error: '' });
			return;
		}
		let vigente = true;
		setEstado((e) => ({ ...e, cargando: true, error: '' }));
		cargar(clave, pedir)
			.then((lista) => vigente && setEstado({ lista, cargando: false, error: '' }))
			.catch((err) => vigente && setEstado({ lista: [], cargando: false, error: err.message }));
		return () => {
			vigente = false;
		};
	}, [clave, intento]);

	return { ...estado, reintentar: () => setIntento((n) => n + 1) };
};

export const useProvincias = () => useLista('provincias', getProvinciasApi);

export const useLocalidades = (provinciaId) =>
	useLista(provinciaId ? `localidades-${provinciaId}` : null, () => getLocalidadesApi(provinciaId));
