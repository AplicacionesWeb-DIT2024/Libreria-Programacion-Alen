export const REGEX = {
	nombre: /^\p{L}[\p{L}\s'’-]*$/u,
	username: /^[A-Za-z0-9._-]+$/,
	email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
	telefono: /^\d{6,14}$/,
	numero: /^(\d{1,6}|S\/N)$/,
	codigoPostal: /^\d{4}$/,
	calle: /^[\p{L}\d][\p{L}\d\s.'’-]*$/u,
};

export const AYUDAS = {
	nombre: 'Se permiten solo letras, espacios, apóstrofes y guiones. Debe empezar con una letra.',
	apellido: 'Se permiten solo letras, espacios, apóstrofes y guiones. Debe empezar con una letra.',
	fecha_nacimiento: 'Debe ser mayor de 18 años.',
	username: 'Entre 4 y 50 caracteres: letras, números, . _ -',
	email: 'Debe tener formato usuario@dominio.com',
	domicilio_calle: 'Indique la calle de su domicilio: solo letras, números, espacios, puntos, guiones y apóstrofes.',
	domicilio_numero: 'Solo números, o S/N si no tiene número.',
	provincia_id: 'Elija primero su provincia: después podrá buscar la localidad.',
	localidad_id: 'Primero elija la provincia. Una vez elegida, escriba para buscar la localidad y elíjala de la lista.',
	domicilio_codigo_postal: 'Solo 4 números. Se completa solo al elegir la localidad.',
	password_actual: 'Ingrese su contraseña actual.',
};

const soloNombre = (v) =>
	v
		.replace(/[^\p{L}\s'’-]/gu, '') 
		.replace(/^[^\p{L}]+/u, ''); 

const soloNumeros = (v) => v.replace(/\D/g, '');


const soloCalle = (v) => v.replace(/[^\p{L}\d\s.'’-]/gu, '').replace(/^[^\p{L}\d]+/u, '');

const numeroDeCalle = (v) => {
	const texto = v.toUpperCase().replace(/\s/g, '');
	if (!texto.startsWith('S')) return soloNumeros(texto);
	if (texto.startsWith('SN')) return 'S/N';
	let resultado = '';
	for (const c of texto) {
		if (c !== 'S/N'[resultado.length]) break;
		resultado += c;
	}
	return resultado;
};

const AVISO_NOMBRE = 'Solo se permiten letras, espacios, apóstrofes y guiones, y debe empezar con una letra.';

const FILTROS = {
	nombre: { filtrar: soloNombre, aviso: AVISO_NOMBRE },
	apellido: { filtrar: soloNombre, aviso: AVISO_NOMBRE },
	telefono: { filtrar: soloNumeros, aviso: 'El teléfono lleva solo números (sin espacios, guiones ni +).' },
	domicilio_calle: { filtrar: soloCalle, aviso: 'La calle solo puede tener letras, números, espacios, puntos, guiones y apóstrofes.' },
	domicilio_numero: { filtrar: numeroDeCalle, aviso: 'Use solo números, o S/N si no tiene número.' },
	domicilio_codigo_postal: { filtrar: soloNumeros, aviso: 'El código postal lleva solo números.' },
};


export const filtrarCampo = (campo, valor) => {
	const filtro = FILTROS[campo];
	if (!filtro) return { valor, aviso: null };
	const limpio = filtro.filtrar(valor);
	return { valor: limpio, aviso: limpio.length < valor.length ? filtro.aviso : null };
};

export const limpiar = (valor) => String(valor ?? '').trim().replace(/\s+/g, ' ');

const aISO = (fecha) =>
	`${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;

export const FECHA_MINIMA = '1900-01-01';

export const fechaMaximaNacimiento = () => {
	const hoy = new Date();
	const limite = new Date(hoy.getFullYear() - 18, hoy.getMonth(), hoy.getDate());
	if (limite.getMonth() !== hoy.getMonth()) limite.setDate(0);
	return aISO(limite);
};

export const ajustarFecha = (valor) => {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(valor ?? '')) return { valor, aviso: null };
	const maxima = fechaMaximaNacimiento();
	if (valor > maxima) {
		return { valor: maxima, aviso: 'La fecha se ajustó a la máxima permitida: debe ser mayor de 18 años.' };
	}
	if (valor < FECHA_MINIMA) {
		return { valor: FECHA_MINIMA, aviso: 'La fecha se ajustó a la mínima permitida (01/01/1900).' };
	}
	return { valor, aviso: null };
};

export const requisitosPassword = (password = '') => [
	{ ok: password.length >= 8, texto: 'Al menos 8 caracteres' },
	{ ok: /[a-z]/.test(password) && /[A-Z]/.test(password), texto: 'La contraseña debe incluir mayúsculas y minúsculas' },
	{ ok: /\d/.test(password), texto: 'Al menos un número' },
];

const REGLAS = {
	nombre: (v) => {
		v = limpiar(v);
		if (!v) return 'Ingrese su nombre.';
		if (v.length > 255) return 'El nombre no puede superar los 255 caracteres.';
		if (!REGEX.nombre.test(v)) return 'El nombre solo puede tener letras, espacios, apóstrofes y guiones, y debe empezar con una letra.';
	},
	apellido: (v) => {
		v = limpiar(v);
		if (!v) return 'Ingrese su apellido.';
		if (v.length > 255) return 'El apellido no puede superar los 255 caracteres.';
		if (!REGEX.nombre.test(v)) return 'El apellido solo puede tener letras, espacios, apóstrofes y guiones, y debe empezar con una letra.';
	},
	fecha_nacimiento: (v) => {
		if (!v) return 'Ingrese su fecha de nacimiento.';
		if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || v < FECHA_MINIMA) return 'Ingrese una fecha de nacimiento válida.';
		if (v > fechaMaximaNacimiento()) return 'Debe ser mayor de 18 años para registrarse.';
	},
	telefono: (v) => {
		v = limpiar(v);
		if (v && !REGEX.telefono.test(v)) return 'El teléfono debe tener entre 6 y 14 números.';
	},
	username: (v) => {
		v = limpiar(v);
		if (!v) return 'Elija un nombre de usuario.';
		if (v.length < 4) return 'El nombre de usuario debe tener al menos 4 caracteres.';
		if (v.length > 50) return 'El nombre de usuario no puede superar los 50 caracteres.';
		if (!REGEX.username.test(v)) return 'Use solo letras, números, puntos, guiones y guiones bajos (sin espacios).';
	},
	email: (v) => {
		v = String(v ?? '').trim();
		if (!v) return 'Ingrese su email.';
		if (v.length > 255) return 'El email no puede superar los 255 caracteres.';
		if (!REGEX.email.test(v)) return 'Ingrese un email válido.';
	},
	password: (v) => {
		if (!v) return 'Elija una contraseña.';
		if (v.length > 72) return 'La contraseña no puede superar los 72 caracteres.';
		if (requisitosPassword(v).some((r) => !r.ok)) return 'La contraseña no cumple los requisitos.';
	},
	password_confirmation: (v, datos) => {
		if (!v) return 'Repita la contraseña.';
		if (v !== datos.password) return 'Las contraseñas no coinciden.';
	},
	domicilio_calle: (v) => {
		v = limpiar(v);
		if (!v) return 'Ingrese la calle.';
		if (v.length > 255) return 'La calle no puede superar los 255 caracteres.';
		if (!REGEX.calle.test(v)) return 'La calle solo puede tener letras, números, espacios, puntos, guiones y apóstrofes.';
	},
	domicilio_numero: (v) => {
		v = limpiar(v);
		if (!v) return 'Ingrese el número.';
		if (!REGEX.numero.test(v)) return 'Use solo números (hasta 6), o S/N si no tiene número.';
	},
	provincia_id: (v) => {
		if (!v) return 'Elija su provincia.';
	},
	localidad_id: (v) => {
		if (!v) return 'Elija su localidad de la lista.';
	},
	domicilio_codigo_postal: (v) => {
		v = limpiar(v);
		if (!v) return 'Ingrese el código postal.';
		if (!REGEX.codigoPostal.test(v)) return 'El código postal debe tener 4 números.';
	},
};

export const FOTO_TIPOS = ['image/jpeg', 'image/png', 'image/webp'];
export const FOTO_MAX_MB = 2;

export const validarFoto = (archivo) => {
	if (!archivo) return null; 
	if (!FOTO_TIPOS.includes(archivo.type)) return 'La foto debe ser JPG, PNG o WEBP.';
	if (archivo.size > FOTO_MAX_MB * 1024 * 1024) return `La foto no puede superar los ${FOTO_MAX_MB} MB.`;
	return null;
};

export const aFormData = (datos) => {
	const fd = new FormData();
	Object.entries(datos).forEach(([clave, valor]) => {
		if (valor === null || valor === undefined) return;
		fd.append(clave, typeof valor === 'boolean' ? (valor ? '1' : '0') : valor);
	});
	return fd;
};

export const validarCampo = (campo, datos) => REGLAS[campo]?.(datos[campo], datos) ?? null;

export const validarRegistro = (datos) =>
	Object.fromEntries(
		Object.keys(REGLAS)
			.map((campo) => [campo, validarCampo(campo, datos)])
			.filter(([, error]) => error),
	);

export const prepararRegistro = (datos) => ({
	...Object.fromEntries(Object.entries(datos).map(([k, v]) => [k, k.startsWith('password') ? v : limpiar(v)])),
	email: String(datos.email).trim().toLowerCase(),
	telefono: limpiar(datos.telefono) || null,
});