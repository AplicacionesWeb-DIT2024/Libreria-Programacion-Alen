import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { getLibroApi } from '../services/api';
import { Icon } from '../components/Icon';
import { BotonDeseado } from '../components/BotonDeseado';
import { GaleriaLibro } from '../components/GaleriaLibro';
import { CarruselLibros } from '../components/CarruselLibros';
import { formatearPrecio, normalizarLibro } from '../utils/libros';
import './LibroDetalle.css';
import { useConexion } from '../hooks/useConexion';

const POCO_STOCK = 3;
const textoStock = (stock) => (stock === 1 ? 'Queda 1 disponible' : `Quedan ${stock} disponibles`);
const claseStock = (stock) => (stock === 1 ? 'card-stock-ultimo' : stock <= POCO_STOCK ? 'card-stock-poco' : '');

const unirConY = (lista) => (lista.length <= 1 ? lista[0] ?? '' : `${lista.slice(0, -1).join(', ')} y ${lista.at(-1)}`);

const TEXTO_VOLVER = {
	pedidos: 'Volver a Mis pedidos',
	deseados: 'Volver a la lista de deseados',
};

const Pestanias = ({ pestanias }) => {
	const [activa, setActiva] = useState(pestanias[0].id);
	const base = useId();
	const refs = useRef({});

	const teclado = (e) => {
		if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
		const i = pestanias.findIndex((p) => p.id === activa);
		const siguiente = pestanias[(i + (e.key === 'ArrowRight' ? 1 : -1) + pestanias.length) % pestanias.length];
		setActiva(siguiente.id);
		refs.current[siguiente.id]?.focus();
	};

	return (
		<section className='detalle-tabs'>
			<div className='detalle-tabs-lista' role='tablist' aria-label='Información del libro' onKeyDown={teclado}>
				{pestanias.map((p) => (
					<button
						key={p.id}
						ref={(el) => (refs.current[p.id] = el)}
						type='button'
						role='tab'
						id={`${base}-tab-${p.id}`}
						aria-selected={p.id === activa}
						aria-controls={`${base}-panel-${p.id}`}
						tabIndex={p.id === activa ? 0 : -1}
						className={`detalle-tab ${p.id === activa ? 'activa' : ''}`}
						onClick={() => setActiva(p.id)}
					>
						{p.titulo}
					</button>
				))}
			</div>
			{pestanias.map((p) => (
				<div
					key={p.id}
					role='tabpanel'
					id={`${base}-panel-${p.id}`}
					aria-labelledby={`${base}-tab-${p.id}`}
					hidden={p.id !== activa}
					className='detalle-tab-panel'
				>
					{p.contenido}
				</div>
			))}
		</section>
	);
};


export const LibroDetalle = ({ carrito }) => {
	const { id } = useParams();
	const navigate = useNavigate();
	const location = useLocation();
	const [libro, setLibro] = useState(null);
	const [error, setError] = useState(null); 
	const [intento, setIntento] = useState(0);
	const [cantidad, setCantidad] = useState(1);
	const [recienAgregado, setRecienAgregado] = useState(false);
	const enLinea = useConexion();

	useEffect(() => {
		const ctrl = new AbortController();
		setLibro(null);
		setError(null);
		setCantidad(1);
		getLibroApi(id, ctrl.signal)
			.then((data) => setLibro(normalizarLibro(data)))
			.catch((err) => {
				if (err.name !== 'AbortError') 
					setError({ status: navigator.onLine ? err.status : 'offline', mensaje: err.message });
			});
		return () => ctrl.abort();
	}, [id, intento]);

	useEffect(() => {
		if (enLinea && error?.status === 'offline') setIntento((n) => n + 1);
	}, [enLinea, error]);

	useEffect(() => {
		if (!libro) return;
		const anterior = document.title;
		document.title = `${libro.nombre} | ByteBooks`;
		return () => {
			document.title = anterior;
		};
	}, [libro]);


	const pasos = location.state?.pasos ?? 1;
	const directo = location.state?.directo ?? location.key === 'default';
	const origen = location.state?.origen;
	const volver = () => (directo ? navigate('/') : navigate(-pasos));
	const textoVolver = (!directo && TEXTO_VOLVER[origen]) || 'Volver al catálogo';

	const Volver = (
		<button type='button' className='volver-link' onClick={volver}>
			<Icon name='arrowLeft' size={18} /> {textoVolver}
		</button>
	);

	if (error?.status === 'offline') {
		return (
			<main className='detalle-page'>
				{Volver}
				<div className='state'>
					<Icon name='cloudOff' size={48} strokeWidth={1.2} />
					<h3>Este libro no está disponible sin conexión</h3>
					<p>Solo se guardan los libros que ya visitó. Se cargará solo cuando vuelva la conexión.</p>
				</div>
			</main>
		);
	}

	if (error) {
		const noExiste = error.status === 404;
		return (
			<main className='detalle-page'>
				{Volver}
				<div className='state'>
					<Icon name={noExiste ? 'book' : 'alert'} size={48} strokeWidth={1.2} />
					<h3>{noExiste ? 'No encontramos este libro' : 'No se pudo cargar el libro'}</h3>
					<p>{noExiste ? 'Puede que ya no esté a la venta.' : error.mensaje}</p>
					{noExiste ? (
						<Link to='/' className='btn btn-primary'>
							Ir a la tienda
						</Link>
					) : (
						<button type='button' className='btn btn-ghost' onClick={() => setIntento((n) => n + 1)}>
							Reintentar
						</button>
					)}
				</div>
			</main>
		);
	}

	if (!libro) {
		return (
			<main className='detalle-page' aria-busy='true'>
				{Volver}
				<div className='detalle-principal'>
					<div className='sk detalle-sk-imagen' />
					<div>
						<div className='sk sk-line' style={{ height: 26, width: '80%' }} />
						<div className='sk sk-line sk-short' />
						<div className='sk sk-line' style={{ width: '50%' }} />
						<div className='sk sk-line' style={{ height: 30, width: '35%', marginTop: 24 }} />
						<div className='sk sk-btn' style={{ marginLeft: 0, width: '60%', height: 46 }} />
					</div>
				</div>
			</main>
		);
	}

	const stock = Number(libro.stock ?? 0);
	const sinStock = libro.sin_stock === true || stock <= 0;
	const enCarrito = carrito.items.find((i) => i.id === libro.id)?.quantity ?? 0;
	const maximo = Math.max(0, stock - enCarrito); 
	const cantidadValida = Math.min(cantidad, Math.max(maximo, 1));

	const agregar = () => {
		if (maximo <= 0) return;
		const n = Math.min(cantidadValida, maximo);
		if (enCarrito > 0) carrito.cambiarCantidad(libro.id, n);
		else {
			carrito.agregar(libro);
			if (n > 1) carrito.cambiarCantidad(libro.id, n - 1);
		}
		setCantidad(1);
		setRecienAgregado(true);
		setTimeout(() => setRecienAgregado(false), 1400);
	};

	const autores = libro.autores?.length ? libro.autores : String(libro.autor ?? '').split(',').map((a) => a.trim()).filter(Boolean);
	const categoria = [libro.categoria, libro.subcategoria].filter(Boolean).join(' · ');
	const datos = [
		['Editorial', libro.editorial],
		['Edición', libro.edicion && `${libro.edicion}ª edición`],
		['Año', libro.anio],
		['Idioma', libro.idioma_nombre ?? libro.idioma],
		['Categoría', [libro.categoria, libro.subcategoria].filter(Boolean).join(' › ')],
	].filter(([, valor]) => valor);

	const ficha = [
		['Autores', unirConY(autores)],
		['Editorial', libro.editorial],
		['Idioma', libro.idioma_nombre ?? libro.idioma],
		['Edición', libro.edicion && `${libro.edicion}ª`],
		['Año de publicación', libro.anio],
		['País de origen', libro.pais_origen],
		['País de impresión', libro.pais_impresion],
		['Categoría', [libro.categoria, libro.subcategoria].filter(Boolean).join(' › ')],
	].filter(([, valor]) => valor);

	const relacionadosDe = (grupo) =>
		grupo?.libros?.length ? { nombre: grupo.nombre, libros: grupo.libros.map(normalizarLibro) } : null;
	const relacionados = {
		autor: relacionadosDe(libro.relacionados?.autor),
		editorial: relacionadosDe(libro.relacionados?.editorial),
	};

	const pestanias = [
		libro.descripcion && {
			id: 'descripcion',
			titulo: 'Descripción',
			contenido: <p className='detalle-descripcion'>{libro.descripcion}</p>,
		},
		{
			id: 'ficha',
			titulo: 'Ficha técnica',
			contenido: (
				<dl className='detalle-ficha'>
					{ficha.map(([etiqueta, valor]) => (
						<div key={etiqueta}>
							<dt>{etiqueta}</dt>
							<dd>{valor}</dd>
						</div>
					))}
				</dl>
			),
		},
	].filter(Boolean);

	return (
		<main className='detalle-page'>
			{Volver}

			<article className='detalle-principal'>
				<GaleriaLibro imagenes={libro.imagenes ?? []} nombre={libro.nombre}>
					{sinStock && <span className='sello-sin-stock'>Sin stock</span>}
					<BotonDeseado libro={libro} />
				</GaleriaLibro>

				<div className='detalle-info'>
					{categoria && <p className='detalle-categoria'>{categoria}</p>}
					<h1 className='detalle-titulo'>{libro.nombre}</h1>
					{autores.length > 0 && (
						<div className='detalle-autores'>
							<span className='detalle-etiqueta'>{autores.length > 1 ? 'Autores' : 'Autor'}</span>
							<ul>
								{autores.map((autor) => (
									<li key={autor}>
										<Link to={`/?q=${encodeURIComponent(autor)}`} state={{ alCatalogo: true }} className='detalle-autor'>
											{autor}
										</Link>
									</li>
								))}
							</ul>
						</div>
					)}

					{datos.length > 0 && (
						<dl className='detalle-datos'>
							{datos.map(([etiqueta, valor]) => (
								<div key={etiqueta}>
									<dt>{etiqueta}</dt>
									<dd>{valor}</dd>
								</div>
							))}
						</dl>
					)}

					<div className='detalle-compra'>
						<p className='detalle-precio'>{formatearPrecio(libro.precio)}</p>

						{!sinStock && (
							<p className={`card-stock ${claseStock(stock)}`}>
								<span className='card-stock-punto' aria-hidden='true' />
								{textoStock(stock)}
							</p>
						)}

						{!sinStock && enCarrito > 0 && (
							<p className='detalle-nota'>
								{maximo > 0
									? `Ya tienes ${enCarrito} en el carrito.`
									: `Ya tienes en el carrito todas las unidades disponibles (${enCarrito}).`}
							</p>
						)}

						{sinStock ? (
							<>
								<button type='button' className='btn btn-primary btn-block' disabled>
									Sin stock
								</button>
								<p className='detalle-nota'>Guárdelo en su lista de deseados con el corazón para tenerlo a mano.</p>
							</>
						) : (
							<>
								{maximo > 0 && (
									<div className='detalle-cantidad'>
										<span id='detalle-cantidad-label'>Cantidad</span>
										<div className='detalle-cantidad-control' role='group' aria-labelledby='detalle-cantidad-label'>
											<button
												type='button'
												onClick={() => setCantidad((c) => Math.max(1, c - 1))}
												disabled={cantidadValida <= 1}
												aria-label='Restar uno'
											>
												<Icon name='minus' size={16} />
											</button>
											<output aria-live='polite'>{cantidadValida}</output>
											<button
												type='button'
												onClick={() => setCantidad((c) => Math.min(maximo, c + 1))}
												disabled={cantidadValida >= maximo}
												aria-label='Sumar uno'
											>
												<Icon name='plus' size={16} />
											</button>
										</div>
									</div>
								)}

								<button
									type='button'
									className={`btn btn-primary btn-block detalle-agregar ${recienAgregado ? 'is-added' : ''}`}
									onClick={agregar}
									disabled={maximo <= 0}
								>
									<Icon name={recienAgregado ? 'check' : 'cart'} size={18} />
									{recienAgregado ? 'Agregado' : 'Agregar al carrito'}
								</button>

							</>
						)}
					</div>
				</div>
			</article>

			<Pestanias pestanias={pestanias} />

			{relacionados.autor && (
				<CarruselLibros titulo={`Más libros del mismo autor`} libros={relacionados.autor.libros} pasos={pasos} directo={directo} origen={origen} />
			)}
			{relacionados.editorial && (
				<CarruselLibros titulo={`Más libros de la misma editorial`} libros={relacionados.editorial.libros} pasos={pasos} directo={directo} origen={origen} />
			)}
		</main>
	);
};