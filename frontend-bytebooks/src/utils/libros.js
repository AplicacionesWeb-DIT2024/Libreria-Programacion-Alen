
const aTexto = (valor) => {
	if (valor == null) return '';
	if (Array.isArray(valor)) return valor.map(aTexto).filter(Boolean).join(', ');
	if (typeof valor === 'object') return valor.nombre ?? valor.name ?? valor.titulo ?? '';
	return String(valor);
};

const aAnio = (valor) => {
	if (valor == null || valor === '') return null;
	const match = String(valor).match(/\d{4}/);
	return match ? Number(match[0]) : null;
};

export const normalizarLibro = (raw) => ({
	...raw,
	id: raw.id,
	nombre: aTexto(raw.nombre ?? raw.titulo),
	precio: Number(raw.precio) || 0,
	autor: aTexto(raw.autor ?? raw.autores),
	editorial: aTexto(raw.editorial),
	categoria: aTexto(raw.categoria),
	subcategoria: aTexto(raw.subcategoria),
	anio: aAnio(raw.anio_publicacion ?? raw.anio ?? raw.fecha_publicacion),
	imagenes: [raw.imagen_original, raw.imagen_referencia_2, raw.imagen_referencia_3].filter(Boolean),
});




export const sinTildes = (texto) =>
	String(texto ?? '')
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.trim();

const NOMBRES_IDIOMA = {
	es: 'Español',
	en: 'Inglés',
	pt: 'Portugués',
	de: 'Alemán',
	fr: 'Francés',
	it: 'Italiano',
};

export const idiomaDe = (libro) => libro.idioma_nombre ?? NOMBRES_IDIOMA[libro.idioma] ?? libro.idioma ?? '';

const unicosOrdenados = (valores) =>
	[...new Set(valores.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));


export const obtenerOpciones = (libros, categoriaElegida) => ({
	categorias: unicosOrdenados(libros.map((l) => l.categoria)),
	subcategorias: unicosOrdenados(
		libros
			.filter((l) => !categoriaElegida || l.categoria === categoriaElegida)
			.map((l) => l.subcategoria),
	),
	editoriales: unicosOrdenados(libros.map((l) => l.editorial)),
	autores: unicosOrdenados(libros.flatMap((l) => l.autor.split(',').map((a) => a.trim()))),
	idiomas: unicosOrdenados(libros.map(idiomaDe)),
});

export const FILTROS_INICIALES = {
	categoria: '',
	subcategoria: '',
	editorial: '',
	autor: '',
	idioma: '',
	precioMin: '',
	precioMax: '',
};

export const OPCIONES_ORDEN = [
	{ valor: 'relevancia', texto: 'Más relevantes' },
	{ valor: 'precio-asc', texto: 'Precio: menor a mayor' },
	{ valor: 'precio-desc', texto: 'Precio: mayor a menor' },
	{ valor: 'anio-desc', texto: 'Año: más recientes' },
	{ valor: 'anio-asc', texto: 'Año: más antiguos' },
	{ valor: 'editorial-asc', texto: 'Editorial: A → Z' },
	{ valor: 'editorial-desc', texto: 'Editorial: Z → A' },
	{ valor: 'nombre-asc', texto: 'Título: A → Z' },
	{ valor: 'nombre-desc', texto: 'Título: Z → A' },
];

export const filtrarLibros = (libros, busqueda, filtros) => {
	const q = sinTildes(busqueda);
	const min = filtros.precioMin === '' ? -Infinity : Number(filtros.precioMin);
	const max = filtros.precioMax === '' ? Infinity : Number(filtros.precioMax);

	return libros.filter((l) => {
		if (filtros.categoria && l.categoria !== filtros.categoria) return false;
		if (filtros.subcategoria && l.subcategoria !== filtros.subcategoria) return false;
		if (filtros.editorial && l.editorial !== filtros.editorial) return false;
		if (filtros.autor && !l.autor.split(',').map((a) => a.trim()).includes(filtros.autor)) return false;
		if (filtros.idioma && idiomaDe(l) !== filtros.idioma) return false;
		if (l.precio < min || l.precio > max) return false;
		if (!q) return true;
		const texto = sinTildes([l.nombre, l.autor, l.editorial, l.categoria, l.subcategoria,idiomaDe(l),l.descripcion, l.anio,l.edicion && `${l.edicion}ª edición`, l.edicion && `${l.edicion}a edicion`].filter(Boolean).join(' '));
		return q.split(/\s+/).every((palabra) => texto.includes(palabra));
	});
};

const comparar = {
	'precio-asc': (a, b) => a.precio - b.precio,
	'precio-desc': (a, b) => b.precio - a.precio,
	'anio-desc': (a, b) => (b.anio ?? -Infinity) - (a.anio ?? -Infinity),
	'anio-asc': (a, b) => (a.anio ?? Infinity) - (b.anio ?? Infinity),
	'editorial-asc': (a, b) => a.editorial.localeCompare(b.editorial, 'es'),
	'editorial-desc': (a, b) => b.editorial.localeCompare(a.editorial, 'es'),
	'nombre-asc': (a, b) => a.nombre.localeCompare(b.nombre, 'es'),
	'nombre-desc': (a, b) => b.nombre.localeCompare(a.nombre, 'es'),
};


const CAMPOS_RELEVANCIA = [
	[(l) => l.nombre, 10],
	[(l) => l.autor, 6],
	[(l) => l.editorial, 3],
	[(l) => `${l.categoria} ${l.subcategoria}`, 2],
];

const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const coincidencia = (texto, palabra) => {
	if (!texto.includes(palabra)) return 0;
	const p = escaparRegex(palabra);
	if (new RegExp(`(^|[^a-z0-9])${p}($|[^a-z0-9])`).test(texto)) return 1;
	if (new RegExp(`(^|[^a-z0-9])${p}`).test(texto)) return 0.7;
	return 0.4;
};

const puntaje = (libro, q) => {
	const campos = CAMPOS_RELEVANCIA.map(([leer, peso]) => [sinTildes(leer(libro)), peso]);
	let total = 0;
	for (const palabra of q.split(/\s+/).filter(Boolean)) {
		total += Math.max(...campos.map(([texto, peso]) => peso * coincidencia(texto, palabra)));
	}
	const titulo = campos[0][0];
	if (titulo === q) total += 30;
	else if (coincidencia(titulo, q) === 1) total += 15;
	else if (titulo.startsWith(q)) total += 8;
	return total;
};

export const ordenarLibros = (libros, orden, busqueda = '') => {
	const q = sinTildes(busqueda);
	let ordenados;
	if (comparar[orden]) {
		ordenados = [...libros].sort(comparar[orden]);
	} else if (q) {
		const puntos = new Map(libros.map((l) => [l.id, puntaje(l, q)]));
		ordenados = [...libros].sort((a, b) => puntos.get(b.id) - puntos.get(a.id));
	} else {
		ordenados = [...libros];
	}
	return ordenados.sort((a, b) => Number(a.sin_stock === true) - Number(b.sin_stock === true));
};

export const formatearPrecio = (valor) =>
	new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(valor);
