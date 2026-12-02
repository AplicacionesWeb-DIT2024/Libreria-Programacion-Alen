import { useState } from 'react';
import { ariaCampo } from '../components/Campo';
import { AYUDAS, ajustarFecha, filtrarCampo } from '../utils/validaciones';

const soloConError = (errores) => Object.fromEntries(Object.entries(errores).filter(([, error]) => error));


export const useFormulario = (inicial, validar) => {
	const [base, setBase] = useState(inicial);
	const [datos, setDatos] = useState(inicial);
	const [errores, setErrores] = useState({});
	const [avisos, setAvisos] = useState({});
	const [tocados, setTocados] = useState({});

	const cambiar = (e) => {
		const { name } = e.target;
		const { valor: value, aviso } = filtrarCampo(name, e.target.value);
		setAvisos((a) => ({ ...a, [name]: aviso }));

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

	const salir = (e) => {
		const { name } = e.target;
		let nuevos = datos;

		if (name === 'fecha_nacimiento') {
			const { valor, aviso } = ajustarFecha(datos.fecha_nacimiento);
			if (aviso) {
				nuevos = { ...datos, fecha_nacimiento: valor };
				setDatos(nuevos);
			}
			setAvisos((a) => ({ ...a, fecha_nacimiento: aviso }));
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
		setBase(nuevos);
		setDatos(nuevos);
		setErrores({});
		setAvisos({});
		setTocados({});
	};

	const modificado = Object.keys(base).some((c) => (datos[c] ?? '') !== (base[c] ?? ''));

	const errorDe = (nombre) => errores[nombre] || avisos[nombre];

	const campo = (nombre, ayuda = AYUDAS[nombre]) => ({ id: nombre, error: errorDe(nombre), ayuda });

	const props = (nombre, ayuda = AYUDAS[nombre]) => ({
		...ariaCampo(nombre, errorDe(nombre), ayuda),
		value: datos[nombre] ?? '',
		onChange: cambiar,
		onBlur: salir,
	});

	return {
		datos,
		errores,
		setErrores,
		errorDe,
		cambiar,
		salir,
		campo,
		props,
		validarTodo,
		erroresDelServidor,
		reiniciar,
		modificado,
	};
};