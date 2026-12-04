
const BASE = `${import.meta.env.VITE_API_URL}/api/api`;

export const RUTAS = {
	libros: '/libros',
	login: '/loginApi',
	registro: '/registro',
	logout: '/logoutApi',
	crearPedido: '/crearPedido',
};

export class ApiError extends Error {
	constructor(status, mensaje, errores = {}, datos = {}) {
		super(mensaje);
		this.status = status;
		this.errores = errores;
		this.datos = datos;
	}
}

const request = async (ruta, { method = 'GET', body, token, signal } = {}) => {
	const esFormData = body instanceof FormData;
	let res;
	try {
		res = await fetch(`${BASE}${ruta}`, {
			method,
			signal,
			headers: {
				Accept: 'application/json',
				...(body && !esFormData ? { 'Content-Type': 'application/json' } : {}),
				...(token ? { Authorization: `Bearer ${token}` } : {}),
			},
			body: !body ? undefined : esFormData ? body : JSON.stringify(body),
		});
	} catch (e) {
		if (e.name === 'AbortError') throw e;
		throw new ApiError(0, 'No pudimos conectarnos con el servidor. Revise su conexión e intente de nuevo.');
	}

	const data = await res.json().catch(() => null);

	if (!res.ok) {
		if (res.status === 401 && token && ruta !== RUTAS.logout) {
			window.dispatchEvent(new Event('sesion-vencida'));
			throw new ApiError(401, 'Su sesión expiró. Inicie sesión de nuevo.', {}, data ?? {});
		}
		const mensaje =
			data?.error ??
			data?.message ??
			(res.status === 429 ? 'Demasiados intentos. Espere un minuto y vuelva a probar.' : `Error ${res.status}`);
		throw new ApiError(res.status, mensaje, data?.errors ?? {}, data ?? {});
	}

	return data;
};

export const getLibros = async (signal) => {
	const data = await request(RUTAS.libros, { signal });
	return Array.isArray(data) ? data : data?.data ?? [];
};

export const loginApi = (username, password) =>
	request(RUTAS.login, { method: 'POST', body: { username, password } });

export const registroApi = (datos) => request(RUTAS.registro, { method: 'POST', body: datos });

export const logoutApi = (token) => request(RUTAS.logout, { method: 'POST', token });

export const crearPedidoApi = (pedido, token) => request(RUTAS.crearPedido, { method: 'POST', body: pedido, token });

export const cancelarPedidoApi = (id, token) => request(`/cancelarPedido/${id}`, { method: 'POST', token });



export const getCarritoApi = (token, signal) => request('/carrito', { token, signal });

export const actualizarCarritoApi = (libroId, cantidad, token) =>
	request(`/carrito/actualizarLibro/${libroId}`, { method: 'PUT', body: { cantidad }, token });

export const quitarDelCarritoApi = (libroId, token) => request(`/carrito/quitarLibro/${libroId}`, { method: 'DELETE', token });

export const vaciarCarritoApi = (token) => request('/carrito/vaciarCarrito', { method: 'DELETE', token });

export const fusionarCarritoApi = (items, token) =>
	request('/carrito/fusionar', {
		method: 'POST',
		body: { items: items.map((i) => ({ libro: i.id, cantidad: i.quantity })) },
		token,
	});


export const getDeseadosApi = (token, signal) => request('/listaDeseados', { token, signal });

export const agregarDeseadoApi = (libroId, token) => request(`/listaDeseados/agregarLibro/${libroId}`, { method: 'POST', token });

export const quitarDeseadoApi = (libroId, token) => request(`/listaDeseados/quitarLibro/${libroId}`, { method: 'DELETE', token });

export const getPedidosApi = (token, signal) => request('/listaPedidos', { token, signal });

export const getPerfilApi = (token, signal) => request('/perfil', { token, signal });

export const editarPerfilApi = (datos, token) => request('/perfil/editar', { method: 'POST', body: datos, token });

export const cambiarPasswordApi = (datos, token) => request('/perfil/password', { method: 'PUT', body: datos, token });

export const getLibroApi = (id, signal) => request(`/libros/${id}`, { signal });


export const getNotificacionesApi = (token, { porPagina = 20, soloNoLeidas = false, cursor = null } = {}, signal) => {
	const params = new URLSearchParams({ por_pagina: porPagina });
	if (soloNoLeidas) params.set('solo', 'no-leidas');
	if (cursor) params.set('cursor', cursor);
	return request(`/notificaciones?${params}`, { token, signal });
};

export const avisarCambioNotificaciones = () => window.dispatchEvent(new Event('notificaciones-cambiaron'));

export const marcarNotificacionApi = (id, token) =>
	request(`/notificaciones/${id}/leida`, { method: 'PATCH', token }).then(avisarCambioNotificaciones);

export const marcarTodasNotificacionesApi = (token) =>
	request('/notificaciones/leidas', { method: 'PATCH', token }).then(avisarCambioNotificaciones);

export const suscribirPushApi = (suscripcion, token) =>
	request('/notificaciones/suscripcion', { method: 'POST', body: suscripcion, token });

export const desuscribirPushApi = (endpoint, token) =>
	request('/notificaciones/desuscripcion', { method: 'DELETE', body: { endpoint }, token });

export const enviarCodigoApi = (token) => request('/verificacion/enviar', { method: 'POST', token });

export const verificarCodigoApi = (codigo, token) =>
	request('/verificacion/verificar', { method: 'POST', body: { codigo }, token });

export const olvidePasswordApi = (email) => request('/password/olvidar', { method: 'POST', body: { email } });

export const restablecerPasswordApi = (datos) => request('/password/restablecer', { method: 'POST', body: datos });

export const getProvinciasApi = () => request('/provincias');

export const getLocalidadesApi = (provinciaId) => request(`/provincias/${provinciaId}/localidades`);