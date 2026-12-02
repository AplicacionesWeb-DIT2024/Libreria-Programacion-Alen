import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { useDeseados } from '../context/ListaDeseadosContext';
import { formatearPrecio, idiomaDe, obtenerOpciones, sinTildes } from '../utils/libros';
import './Deseados.css';

const FILTROS_VACIOS = { categoria: '', subcategoria: '', editorial: '', autor: '', idioma: '' };

const ETIQUETAS_FILTRO = {
	categoria: 'Categoría',
	subcategoria: 'Subcategoría',
	editorial: 'Editorial',
	autor: 'Autor',
	idioma: 'Idioma',
};

const ORDENES = [
	{ valor: 'recientes', texto: 'Agregados recientemente' },
	{ valor: 'antiguos', texto: 'Agregados hace más tiempo' },
	{ valor: 'precio-asc', texto: 'Precio: menor a mayor' },
	{ valor: 'precio-desc', texto: 'Precio: mayor a menor' },
	{ valor: 'nombre-asc', texto: 'Título: A → Z' },
	{ valor: 'nombre-desc', texto: 'Título: Z → A' }
];

const fechaDe = (libro) => (libro.agregado_en ? new Date(libro.agregado_en).getTime() : 0);

const COMPARAR = {
	recientes: (a, b) => fechaDe(b) - fechaDe(a),
	antiguos: (a, b) => fechaDe(a) - fechaDe(b),
	'precio-asc': (a, b) => a.precio - b.precio,
	'precio-desc': (a, b) => b.precio - a.precio,
	'nombre-asc': (a, b) => a.nombre.localeCompare(b.nombre, 'es'),
	'nombre-desc': (a, b) => b.nombre.localeCompare(a.nombre, 'es'),

};

const formatearAgregado = (iso) => {
	if (!iso) return '—';
	const fecha = new Date(iso);
	const hoy = new Date();
	const ayer = new Date();
	ayer.setDate(hoy.getDate() - 1);
	const hora = fecha.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false });

	if (fecha.toDateString() === hoy.toDateString()) return `Hoy, ${hora}`;
	if (fecha.toDateString() === ayer.toDateString()) return `Ayer, ${hora}`;
	return fecha.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const estadoDe = (libro) => {
	if (libro.disponible === false) return { clase: 'gris', texto: 'No disponible' };
	if (libro.sin_stock === true) return { clase: 'gris', texto: 'Sin stock' };
	return { clase: 'ok', texto: 'Disponible' };
};

const Desplegable = ({ id, etiqueta, valor, opciones, onChange, deshabilitado }) => (
	<div className='select-wrap deseados-filtro'>
		<label htmlFor={id} className='sr-only'>
			{etiqueta}
		</label>
		<select id={id} value={valor} onChange={(e) => onChange(e.target.value)} disabled={deshabilitado}>
			<option value=''>{etiqueta}</option>
			{opciones.map((o) => (
				<option key={o} value={o}>
					{o}
				</option>
			))}
		</select>
		<Icon name='chevronDown' size={16} className='select-arrow' />
	</div>
);

const FilaDeseado = ({ libro, enCarrito, onAgregar, onQuitar }) => {
	const [recienAgregado, setRecienAgregado] = useState(false);
	const estado = estadoDe(libro);
	const sePuedeComprar = estado.clase === 'ok';
	const disponible = libro.disponible !== false;
	const datos = [libro.autor, libro.editorial, libro.anio].filter(Boolean).join(' · ');
	const categoria = [libro.categoria, libro.subcategoria].filter(Boolean).join(' · ');

	const agregar = () => {
		onAgregar(libro);
		setRecienAgregado(true);
		setTimeout(() => setRecienAgregado(false), 1200);
	};

	return (
		<li className={`deseado ${sePuedeComprar ? '' : 'deseado-apagado'} ${disponible ? 'deseado-con-enlace' : ''}`}>
			{libro.imagenes?.[0] ? (
				<img src={libro.imagenes[0]} alt='' className='deseado-tapa' loading='lazy' />
			) : (
				<span className='deseado-tapa deseado-tapa-vacia'>
					<Icon name='book' />
				</span>
			)}

			<div className='deseado-info'>
				<h3>
					{disponible ? (
						<Link to={`/libro/${libro.id}`} state={{ origen: 'deseados' }} className='deseado-link'>
							{libro.nombre}
						</Link>
					) : (
						libro.nombre
					)}
				</h3>
				{categoria && <p className='deseado-categoria'>{categoria}</p>}
				{datos && <p className='deseado-datos'>{datos}</p>}
			</div>

			<div className='deseado-agregado'>
				<span>Agregado</span>
				<strong>{formatearAgregado(libro.agregado_en)}</strong>
			</div>

			<div className='deseado-precio'>
				<span className={`deseado-estado deseado-estado-${estado.clase}`}>{estado.texto}</span>
				<strong>{formatearPrecio(libro.precio)}</strong>
			</div>

			<div className='deseado-acciones'>
				{sePuedeComprar ? (
					<button
						type='button'
						className={`btn btn-primary btn-add ${recienAgregado ? 'is-added' : ''}`}
						onClick={agregar}
						aria-label={`Agregar ${libro.nombre} al carrito`}
					>
						<Icon name={recienAgregado ? 'check' : 'cart'} size={16} />
						{recienAgregado ? 'Agregado' : 'Agregar'}
					</button>
				) : (
					<button type='button' className='btn btn-primary btn-add' disabled>
						{estado.texto}
					</button>
				)}
				{sePuedeComprar && enCarrito > 0 && <span className='deseado-en-carrito'>Ya tiene {enCarrito} en el carrito</span>}
				<button type='button' className='deseado-quitar' onClick={() => onQuitar(libro)}>
					<Icon name='heart' size={16} /> Quitar
				</button>
			</div>
		</li>
	);
};

const FilaSkeleton = () => (
	<li className='deseado' aria-hidden='true'>
		<div className='sk deseado-tapa' />
		<div>
			<div className='sk sk-line' />
			<div className='sk sk-line sk-short' />
		</div>
	</li>
);

export const Deseados = ({ carrito }) => {
	const { items, cantidad, cargando, alternar, recargar } = useDeseados();


	useEffect(() => {
		const control = new AbortController();
		recargar(control.signal);
		return () => control.abort();
	}, [recargar]);

	const [busqueda, setBusqueda] = useState('');
	const [filtros, setFiltros] = useState(FILTROS_VACIOS);
	const [orden, setOrden] = useState('recientes');
	const busquedaDiferida = useDeferredValue(busqueda);

	const noDisponibles = items.filter((l) => estadoDe(l).clase !== 'ok').length;

	const opciones = useMemo(() => obtenerOpciones(items, filtros.categoria), [items, filtros.categoria]);

	const resultado = useMemo(() => {
		const q = sinTildes(busquedaDiferida);
		const filtrados = items.filter((l) => {
			if (filtros.categoria && l.categoria !== filtros.categoria) return false;
			if (filtros.subcategoria && l.subcategoria !== filtros.subcategoria) return false;
			if (filtros.editorial && l.editorial !== filtros.editorial) return false;
			if (filtros.autor && !l.autor.split(',').map((a) => a.trim()).includes(filtros.autor)) return false;
			if (filtros.idioma && idiomaDe(l) !== filtros.idioma) return false;
			return !q || q.split(/\s+/).every((palabra) => sinTildes(l.nombre).includes(palabra));
		});
		return [...filtrados].sort(COMPARAR[orden]);
	}, [items, busquedaDiferida, filtros, orden]);

	const setFiltro = (clave, valor) =>
		setFiltros((prev) => ({ ...prev, [clave]: valor, ...(clave === 'categoria' ? { subcategoria: '' } : {}) }));

	const filtrosActivos = Object.entries(filtros).filter(([, v]) => v !== '');
	const hayFiltros = filtrosActivos.length > 0 || busqueda.trim() !== '';

	const limpiar = () => {
		setFiltros(FILTROS_VACIOS);
		setBusqueda('');
	};

	return (
		<main className='deseados-page'>
			<Link to='/' className='volver-link'>
				<Icon name='arrowLeft' size={18} /> Volver al catálogo
			</Link>
			<div className='deseados-head'>
				<h1>Lista de deseados</h1>
				{cantidad > 0 && (
					<p>
						{cantidad === 1 ? '1 libro guardado' : `${cantidad} libros guardados`}
						{noDisponibles > 0 && ` · ${noDisponibles} no disponible${noDisponibles > 1 ? 's' : ''} por ahora`}
					</p>
				)}
			</div>

			{!cargando && cantidad === 0 ? (
				<div className='state'>
					<Icon name='heart' size={48} strokeWidth={1.2} />
					<h3>Todavía no guardó libros</h3>
					<p>Toque el corazón de un libro para guardarlo acá y comprarlo cuando desee.</p>
					<Link to='/' className='btn btn-primary'>
						Ir a la tienda
					</Link>
				</div>
			) : (
				<>
					<div className='deseados-barra' role='search'>
						<div className='deseados-barra-fila'>
							<div className='deseados-buscar'>
								<Icon name='search' size={18} />
								<label htmlFor='deseados-buscar' className='sr-only'>
									Buscar por título
								</label>
								<input
									id='deseados-buscar'
									type='search'
									placeholder='Buscar por título…'
									value={busqueda}
									onChange={(e) => setBusqueda(e.target.value)}
									disabled={cargando}
								/>
							</div>

							<div className='deseados-orden'>
								<label htmlFor='deseados-orden'>Ordenar:</label>
								<div className='select-wrap'>
									<select id='deseados-orden' value={orden} onChange={(e) => setOrden(e.target.value)} disabled={cargando}>
										{ORDENES.map((o) => (
											<option key={o.valor} value={o.valor}>
												{o.texto}
											</option>
										))}
									</select>
									<Icon name='chevronDown' size={16} className='select-arrow' />
								</div>
							</div>
						</div>

						<div className='deseados-filtros'>
							<Desplegable
								id='deseados-categoria'
								etiqueta='Categoría'
								valor={filtros.categoria}
								opciones={opciones.categorias}
								onChange={(v) => setFiltro('categoria', v)}
								deshabilitado={cargando}
							/>
							<Desplegable
								id='deseados-subcategoria'
								etiqueta='Subcategoría'
								valor={filtros.subcategoria}
								opciones={opciones.subcategorias}
								onChange={(v) => setFiltro('subcategoria', v)}
								deshabilitado={cargando}
							/>
							<Desplegable
								id='deseados-editorial'
								etiqueta='Editorial'
								valor={filtros.editorial}
								opciones={opciones.editoriales}
								onChange={(v) => setFiltro('editorial', v)}
								deshabilitado={cargando}
							/>
							<Desplegable
								id='deseados-autor'
								etiqueta='Autor'
								valor={filtros.autor}
								opciones={opciones.autores}
								onChange={(v) => setFiltro('autor', v)}
								deshabilitado={cargando}
							/>
							<Desplegable
								id='deseados-idioma'
								etiqueta='Idioma'
								valor={filtros.idioma}
								opciones={opciones.idiomas}
								onChange={(v) => setFiltro('idioma', v)}
								deshabilitado={cargando}
							/>
						</div>
					</div>

					{hayFiltros && (
						<div className='deseados-chips'>
							{filtrosActivos.map(([clave, valor]) => (
								<button
									key={clave}
									type='button'
									className='chip'
									onClick={() => setFiltro(clave, '')}
									aria-label={`Quitar filtro ${ETIQUETAS_FILTRO[clave]}: ${valor}`}
								>
									{valor} ✕
								</button>
							))}
							<span className='deseados-cuenta'>
								{resultado.length === 1 ? '1 resultado' : `${resultado.length} resultados`}
							</span>
							<button type='button' className='deseados-limpiar' onClick={limpiar}>
								Limpiar filtros
							</button>
						</div>
					)}

					{cargando ? (
						<ul className='deseados-lista' aria-busy='true'>
							{Array.from({ length: 3 }, (_, i) => (
								<FilaSkeleton key={i} />
							))}
						</ul>
					) : resultado.length === 0 ? (
						<div className='state'>
							<Icon name='search' size={48} strokeWidth={1.2} />
							<h3>Ningún libro coincide</h3>
							<p>Pruebe con otras palabras o quite algunos filtros.</p>
							<button type='button' className='btn btn-ghost' onClick={limpiar}>
								Limpiar filtros
							</button>
						</div>
					) : (
						<ul className='deseados-lista'>
							{resultado.map((libro) => (
								<FilaDeseado
									key={libro.id}
									libro={libro}
									enCarrito={carrito.items.find((i) => i.id === libro.id)?.quantity ?? 0}
									onAgregar={carrito.agregar}
									onQuitar={alternar}
								/>
							))}
						</ul>
					)}
				</>
			)}
		</main>
	);
};