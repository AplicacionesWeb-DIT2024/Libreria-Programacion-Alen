import { useEffect, useRef, useState } from 'react';
import { ariaCampo } from '../components/Campo';
import { AYUDAS, ajustarFecha, filtrarCampo } from '../utils/validaciones';

const DURACION_AVISO = 4000;
const DURACION_AVISO_FECHA = 7000;

const soloConError = (errores) => Object.fromEntries(Object.entries(errores).filter(([, error]) => error));

export const useFormulario = (inicial, validar) => {
	const [base, setBase] = useState(inicial);
	const [datos, setDatos] = useState(inicial);
	const [errores, setErrores] = useState({});
	const [avisos, setAvisos] = useState({});
	const [tocados, setTocados] = useState({});
	const timers = useRef({});

	const mostrarAviso = (campo, aviso, duracion = DURACION_AVISO) => {
		clearTimeout(timers.current[campo]);
		setAvisos((a) => ({ ...a, [campo]: aviso }));
		if (aviso) {
			timers.current[campo] = setTimeout(() => setAvisos((a) => ({ ...a, [campo]: null })), duracion);
		}
	};

	const cancelarAvisos = () => {
		Object.values(timers.current).forEach(clearTimeout);
		timers.current = {};
	};

	useEffect(() => cancelarAvisos, []);

	const cambiar = (e) => {
		const { name } = e.target;
		const { valor: value, aviso } = filtrarCampo(name, e.target.value);
		if (aviso) mostrarAviso(name, aviso);

		const nuevos = { ...datos, [name]: value };
		setDatos(nuevos);
		setErrores((er) => {
			const act = { ...er };
			if (tocados[name]) act[name] = validar(name, nuevos);
			if (name === 'password' && tocados.password_confirmation) {
				act.password_confirmation = validar('password_confirmation', nuevos);
			}
			return act;
		});
	};

	const asignar = (valores) => {
		const nuevos = { ...datos, ...valores };
		setDatos(nuevos);
		setErrores((er) => {
			const act = { ...er };
			for (const c of Object.keys(valores)) {
				if (tocados[c] || er[c]) act[c] = validar(c, nuevos);
			}
			return act;
		});
	};

	const salir = (e) => {
		const { name } = e.target;
		let nuevos = datos;

		if (name === 'fecha_nacimiento') {
			const { valor, aviso } = ajustarFecha(datos.fecha_nacimiento);
			if (aviso) {
				nuevos = { ...datos, fecha_nacimiento: valor };
				setDatos(nuevos);
			}
			mostrarAviso('fecha_nacimiento', aviso, DURACION_AVISO_FECHA);
		}

		setTocados((t) => ({ ...t, [name]: true }));
		setErrores((er) => ({ ...er, [name]: validar(name, nuevos) }));
	};

	const validarTodo = () => {
		const campos = Object.keys(base);
		const errs = soloConError(Object.fromEntries(campos.map((c) => [c, validar(c, datos)])));
		setErrores(errs);
		setTocados(Object.fromEntries(campos.map((c) => [c, true])));
		return errs;
	};

	const erroresDelServidor = (errs) => {
		const porCampo = Object.fromEntries(Object.entries(errs).map(([campo, mensajes]) => [campo, mensajes[0]]));
		setErrores(porCampo);
		return porCampo;
	};

	const reiniciar = (nuevos = base) => {
		cancelarAvisos();
		setBase(nuevos);
		setDatos(nuevos);
		setErrores({});
		setAvisos({});
		setTocados({});
	};

	const modificado = Object.keys(base).some((c) => (datos[c] ?? '') !== (base[c] ?? ''));

	const campo = (nombre, ayuda = AYUDAS[nombre]) => ({
		id: nombre,
		error: errores[nombre],
		aviso: avisos[nombre],
		ayuda,
	});

	const props = (nombre, ayuda = AYUDAS[nombre]) => {
		const aria = ariaCampo(nombre, errores[nombre], ayuda);
		if (!errores[nombre] && avisos[nombre]) aria['aria-describedby'] = `${nombre}-aviso`;
		return {
			...aria,
			value: datos[nombre] ?? '',
			onChange: cambiar,
			onBlur: salir,
		};
	};

	return {
		datos,
		errores,
		avisos,
		setErrores,
		cambiar,
		asignar,
		salir,
		campo,
		props,
		validarTodo,
		erroresDelServidor,
		reiniciar,
		modificado,
	};
};
