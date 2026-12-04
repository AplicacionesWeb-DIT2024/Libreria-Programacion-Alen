import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { loginApi, logoutApi, registroApi } from '../services/api';
import { quitarPushDeEsteDispositivo } from '../utils/Push';
import { borrarCachePrivada } from '../utils/cache';

const CLAVE = 'bytebooks-sesion';
const AuthContext = createContext(null);

const leerSesion = () => {
	try {
		return JSON.parse(localStorage.getItem(CLAVE));
	} catch {
		return null;
	}
};

const guardarSesion = (sesion) => {
	try {
		if (sesion) localStorage.setItem(CLAVE, JSON.stringify(sesion));
		else localStorage.removeItem(CLAVE);
	} catch {
	}
};

const aSesion = ({ token, user }) => ({
	token,
	usuario: {
		id: user.id,
		username: user.username,
		email: user.email,
		nombre: [user.name, user.apellido].filter(Boolean).join(' '),
		cliente: user.cliente ?? null,
		emailVerificado: Boolean(user.email_verified_at),
	},
});

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

export const AuthProvider = ({ children }) => {
	const [sesion, setSesion] = useState(leerSesion);
	const [sesionVencida, setSesionVencida] = useState(false);
	const sesionRef = useRef(sesion);
	sesionRef.current = sesion;

	useEffect(() => {
		const alVencer = () => {
			if (!sesionRef.current) return;
			sesionRef.current = null;
			guardarSesion(null);
			setSesion(null);
			setSesionVencida(true);
			borrarCachePrivada().catch(() => {});
		};
		window.addEventListener('sesion-vencida', alVencer);
		return () => window.removeEventListener('sesion-vencida', alVencer);
	}, []);

	const iniciar = (respuesta) => {
		const nueva = aSesion(respuesta);
		guardarSesion(nueva);
		setSesion(nueva);
		setSesionVencida(false);
		return nueva.usuario;
	};

	const login = async (username, password) => iniciar(await loginApi(username, password));

	const registrar = async (datos) => iniciar(await registroApi(datos));

	const actualizarUsuario = (user) => {
		setSesion((actual) => {
			if (!actual) return actual;
			const nueva = aSesion({ token: actual.token, user });
			guardarSesion(nueva);
			return nueva;
		});
	};

		const logout = async () => {
			const token = sesion?.token;
			sesionRef.current = null;
			const minimo = esperar(600);

			const avisarServidor = token
				? Promise.race([
						quitarPushDeEsteDispositivo(token)
							.catch(() => {})
							.then(() => logoutApi(token))
							.catch(() => {}),
						esperar(5000),
					])
				: null;

			try {
				await Promise.all([minimo, avisarServidor]);
				await borrarCachePrivada();
			} finally {
				guardarSesion(null);
				setSesion(null);
			}
		};

	return (
		<AuthContext.Provider
			value={{ usuario: sesion?.usuario ?? null, token: sesion?.token ?? null, login, registrar, logout, actualizarUsuario, sesionVencida,ocultarAvisoSesion: () => setSesionVencida(false) }}
		>
			{children}
		</AuthContext.Provider>
	);
};

export const useAuth = () => {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error('useAuth tiene que usarse dentro de <AuthProvider>');
	return ctx;
};