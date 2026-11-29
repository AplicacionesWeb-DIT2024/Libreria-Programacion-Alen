import { useState } from 'react';
import { ariaCampo } from '../components/Campo';

const soloConError = (errores) => Object.fromEntries(Object.entries(errores).filter(([, error]) => error));


export const useFormulario = (inicial, validar) => {
	const [base, setBase] = useState(inicial);
	const [datos, setDatos] = useState(inicial);
	const [errores, setErrores] = useState({});
	const [tocados, setTocados] = useState({});

	const cambiar = (e) => {
		const { name, value } = e.target;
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
		setTocados((t) => ({ ...t, [name]: true }));
		setErrores((er) => ({ ...er, [name]: validar(name, datos) }));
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
		setTocados({});
	};

	const modificado = Object.keys(base).some((c) => (datos[c] ?? '') !== (base[c] ?? ''));

	const props = (campo, ayuda) => ({
		...ariaCampo(campo, errores[campo], ayuda),
		value: datos[campo] ?? '',
		onChange: cambiar,
		onBlur: salir,
	});

	return { datos, errores, setErrores, cambiar, salir, props, validarTodo, erroresDelServidor, reiniciar, modificado };
};