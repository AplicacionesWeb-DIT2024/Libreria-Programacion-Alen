import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { Link, useLocation, useSearchParams} from 'react-router-dom';
import { Icon } from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { getPedidosApi } from '../services/api';
import { formatearPrecio } from '../utils/libros';
import { useCuentaRegresiva } from '../hooks/useCuentaRegresiva';
import { SeguimientoPedido } from '../components/SeguimientoPedido';
import './MisPedidos.css';

const formatearFecha = (fecha = '') => fecha.split('-').reverse().join('/');


const PERIODOS = [
	{ valor: '', texto: 'Todos', chip: null },
	{ valor: '7', texto: 'Últimos 7 días', chip: 'Últimos 7 días' },
	{ valor: '30', texto: 'Último mes', chip: 'Último mes' },
];

const ORDENES = [
	{ valor: 'recientes', texto: 'Más recientes' },
	{ valor: 'antiguos', texto: 'Más antiguos' },
];

const ESTADOS = [
	{ valor: 'Pendiente', texto: 'Pendiente de pago' },
	{ valor: 'Aceptada', texto: 'Aceptada' },
	{ valor: 'En preparación', texto: 'En preparación' },
	{ valor: 'En distribución', texto: 'En distribución' },
	{ valor: 'Recibido en domicilio', texto: 'Recibido en domicilio' },
	{ valor: 'Cancelada', texto: 'Cancelada' },
	{ valor: 'Rechazada', texto: 'Rechazada' },
];

const FILTROS_INICIALES = { periodo: '', estado: '', categoria: '', orden: 'recientes' };

const fechaDesde = (dias) => {
	const d = new Date();
	d.setDate(d.getDate() - (Number(dias) - 1));
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const categoriasDe = (pedido) => [...new Set(pedido.items.map((i) => i.categoria).filter(Boolean))];

const momento = (pedido) => `${pedido.fecha ?? ''} ${pedido.hora ?? ''}`;

const filtrarPedidos = (pedidos, { periodo, estado, categoria, orden }) => {
	const desde = periodo ? fechaDesde(periodo) : null;

	const filtrados = pedidos.filter(
		(p) => (!desde || (p.fecha ?? '') >= desde) && (!estado || p.estado === estado) && (!categoria || categoriasDe(p).includes(categoria)),
	);

	return filtrados.sort((a, b) => {
		const comparacion = momento(a).localeCompare(momento(b)) || a.id - b.id;
		return orden === 'antiguos' ? comparacion : -comparacion;
	});
};

const Filtro = ({ id, etiqueta, valor, onChange, children }) => (
	<div className='pedidos-filtro'>
		<label htmlFor={id}>{etiqueta}</label>
		<div className='select-wrap'>
			<select id={id} value={valor} onChange={(e) => onChange(e.target.value)}>
				{children}
			</select>
			<Icon name='chevronDown' size={16} className='select-arrow' />
		</div>
	</div>
);

const CLASE_ESTADO = {
	Pendiente: 'estado-pendiente',
	Aceptada: 'estado-proceso',
	'En preparación': 'estado-proceso',
	'En distribución': 'estado-proceso',
	'Recibido en domicilio': 'estado-ok',
	Rechazada: 'estado-cancelado',
	Cancelada: 'estado-cancelado',
};

const PagarPendiente = ({ pedido }) => {
	const tiempo = useCuentaRegresiva(pedido.venceEn);
	return (
		<button type='button' className='btn btn-primary' onClick={() => (window.location.href = pedido.initPoint)}>
			Pagar ({tiempo})
		</button>
	);
};

const TarjetaPedido = ({ pedido, pedidoPendiente }) => {
	const [params, setParams] = useSearchParams();
	const destacado = params.get('pedido') === String(pedido.id); 
	const [abierto, setAbierto] = useState(destacado);
	const ref = useRef(null);
	const puedePagar = pedido.estado === 'Pendiente' && pedidoPendiente?.id === pedido.id;
	const categorias = categoriasDe(pedido);

	useEffect(() => {
		if (!destacado) return;
		setAbierto(true);
		const id = requestAnimationFrame(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
		return () => cancelAnimationFrame(id);
	}, [destacado]);

	return (
		<li className={`pedido ${destacado ? 'pedido-destacado' : ''}`} ref={ref}>
			<div className='pedido-resumen'>
				<div className='pedido-datos'>
					<h2 className='pedido-numero'>Pedido #{pedido.id}</h2>
					<p className='pedido-fecha'>
						{formatearFecha(pedido.fecha)} · {pedido.hora?.slice(0, 5)} hs ·{' '}
						{pedido.cantidad === 1 ? '1 libro' : `${pedido.cantidad} libros`}
					</p>
				</div>

				<span className={`estado ${CLASE_ESTADO[pedido.estado] ?? ''}`}>{pedido.estado_texto}</span>

				<strong className='pedido-total'>{formatearPrecio(pedido.total)}</strong>
			</div>

			{categorias.length > 0 && <p className='pedido-categorias'>{categorias.join(' · ')}</p>}

			<div className='pedido-acciones'>
				<button
					type='button'
					className='btn btn-ghost'
					onClick={() => setAbierto((v) => !v)}
					aria-expanded={abierto}
					aria-controls={`pedido-${pedido.id}`}
				>
					{abierto ? 'Ocultar detalle' : 'Ver detalle y seguimiento'}
					<Icon name='chevronDown' size={16} className={abierto ? 'girado' : ''} />
				</button>
				{puedePagar && <PagarPendiente pedido={pedidoPendiente} />}
			</div>

			{abierto && (
				<div className='pedido-detalle' id={`pedido-${pedido.id}`}>
					<section className='pedido-bloque'>
						<h3 className='pedido-subtitulo'>Seguimiento del envío</h3>
						<SeguimientoPedido pedido={pedido} />
					</section>

					<section className='pedido-bloque'>
						<h3 className='pedido-subtitulo'>Libros del pedido</h3>
						<ul className='pedido-items'>
							{pedido.items.map((item) => {
								const disponible = item.disponible !== false;
								return (
									<li key={item.libro} className={`pedido-item ${disponible ? 'pedido-item-con-enlace' : ''}`}>
										{item.imagen ? (
											<img src={item.imagen} alt='' className='cart-thumb' loading='lazy' />
										) : (
											<span className='cart-thumb cart-thumb-empty'>
												<Icon name='book' />
											</span>
										)}
										<div className='pedido-item-info'>
											<p className='cart-name'>
												{disponible ? (
													<Link to={`/libro/${item.libro}`} state={{ origen: 'pedidos' }} className='pedido-item-link' onClick={() => setParams({ pedido: String(pedido.id) }, { replace: true })}>
														{item.nombre}
													</Link>
												) : (
													item.nombre
												)}
											</p>
											<p className='pedido-item-precio'>
												{item.cantidad} × {formatearPrecio(item.precio_unitario)}
											</p>
										</div>
										<strong>{formatearPrecio(item.precio_total)}</strong>
									</li>
								);
							})}
						</ul>
						<p className='pedido-domicilio'>Envío a: {pedido.domicilio}</p>
					</section>
				</div>
			)}
		</li>
	);
};

export const MisPedidos = ({ carrito }) => {
	const { token } = useAuth();
	const [pedidos, setPedidos] = useState([]);
	const [cargando, setCargando] = useState(true);
	const [error, setError] = useState('');
	const [filtros, setFiltros] = useState(FILTROS_INICIALES);
	const [params] = useSearchParams();
	const pedidoBuscado = params.get('pedido');

	const categorias = useMemo(
		() => [...new Set(pedidos.flatMap(categoriasDe))].sort((a, b) => a.localeCompare(b, 'es')),
		[pedidos],
	);

	const estados = useMemo(
		() => ESTADOS.filter((e) => pedidos.some((p) => p.estado === e.valor)),
		[pedidos],
	);

	const visibles = useMemo(() => filtrarPedidos(pedidos, filtros), [pedidos, filtros]);

	useEffect(() => {
		if (!pedidoBuscado || cargando) return;
		const existe = pedidos.some((p) => String(p.id) === pedidoBuscado);
		const seVe = visibles.some((p) => String(p.id) === pedidoBuscado);
		if (existe && !seVe) setFiltros(FILTROS_INICIALES);
	}, [pedidoBuscado, cargando, pedidos, visibles]);

	const setFiltro = (clave, valor) => setFiltros((f) => ({ ...f, [clave]: valor }));
	const limpiar = () => setFiltros(FILTROS_INICIALES);

	const chips = [
		filtros.periodo && { clave: 'periodo', texto: PERIODOS.find((p) => p.valor === filtros.periodo)?.chip },
		filtros.estado && { clave: 'estado', texto: ESTADOS.find((e) => e.valor === filtros.estado)?.texto },
		filtros.categoria && { clave: 'categoria', texto: filtros.categoria },
	].filter(Boolean);
	const hayFiltros = chips.length > 0;

	const location = useLocation();


	const cargar = useCallback(
		async (signal, { silencioso = false } = {}) => {
			if (!silencioso) setCargando(true);
			setError('');
			try {
				setPedidos(await getPedidosApi(token, signal));
			} catch (err) {
				if (err.name !== 'AbortError' && !silencioso) setError(err.message);
			} finally {
				if (!signal?.aborted) setCargando(false);
			}
		},
		[token],
	);

	const primeraCarga = useRef(true);
	useEffect(() => {
		const control = new AbortController();
		cargar(control.signal, { silencioso: !primeraCarga.current });
		primeraCarga.current = false;
		return () => control.abort();
	}, [cargar, location.key]);

	useEffect(() => {
		const alMensaje = (e) => e.data?.tipo === 'notificacion-nueva' && cargar(undefined, { silencioso: true });
		navigator.serviceWorker?.addEventListener('message', alMensaje);
		return () => navigator.serviceWorker?.removeEventListener('message', alMensaje);
	}, [cargar]);

	return (
		<main className='pedidos-page'>
			<Link to='/' className='volver-link'>
				<Icon name='arrowLeft' size={18} /> Volver al catálogo
			</Link>
			<div className='pedidos-head'>
				<h1>Mis pedidos</h1>
				{!cargando && !error && pedidos.length > 0 && (
					<p aria-live='polite'>
						{hayFiltros
							? `${visibles.length} de ${pedidos.length} pedidos`
							: pedidos.length === 1
								? '1 pedido'
								: `${pedidos.length} pedidos`}
					</p>
				)}
			</div>

			{cargando ? (
				<ul className='pedidos-lista' aria-busy='true'>
					{Array.from({ length: 3 }, (_, i) => (
						<li key={i} className='pedido pedido-skeleton'>
							<div className='sk sk-line' />
							<div className='sk sk-line sk-short' />
						</li>
					))}
				</ul>
			) : error ? (
				<div className='state'>
					<Icon name='alert' size={48} strokeWidth={1.2} />
					<h3>No pudimos cargar sus pedidos</h3>
					<p>{error}</p>
					<button type='button' className='btn btn-primary' onClick={() => cargar()}>
						Reintentar
					</button>
				</div>
			) : pedidos.length === 0 ? (
				<div className='state'>
					<Icon name='cart' size={48} strokeWidth={1.2} />
					<h3>Todavía no realizó pedidos</h3>
					<p>Cuando compre un libro, va a poder seguir su pedido desde acá.</p>
					<Link to='/' className='btn btn-primary'>
						Ir a la tienda
					</Link>
				</div>
			) : (
				<>
					<div className='pedidos-filtros' role='search' aria-label='Filtrar pedidos'>
						<Filtro id='pedidos-periodo' etiqueta='Período' valor={filtros.periodo} onChange={(v) => setFiltro('periodo', v)}>
							{PERIODOS.map((p) => (
								<option key={p.valor} value={p.valor}>
									{p.texto}
								</option>
							))}
						</Filtro>
						<Filtro id='pedidos-estado' etiqueta='Estado' valor={filtros.estado} onChange={(v) => setFiltro('estado', v)}>
							<option value=''>Todos los estados</option>
							{estados.map((e) => (
								<option key={e.valor} value={e.valor}>
									{e.texto}
								</option>
							))}
						</Filtro>
						<Filtro id='pedidos-categoria' etiqueta='Categoría' valor={filtros.categoria} onChange={(v) => setFiltro('categoria', v)}>
							<option value=''>Todas las categorías</option>
							{categorias.map((c) => (
								<option key={c} value={c}>
									{c}
								</option>
							))}
						</Filtro>
						<Filtro id='pedidos-orden' etiqueta='Ordenar por' valor={filtros.orden} onChange={(v) => setFiltro('orden', v)}>
							{ORDENES.map((o) => (
								<option key={o.valor} value={o.valor}>
									{o.texto}
								</option>
							))}
						</Filtro>
					</div>

					{hayFiltros && (
						<div className='pedidos-chips'>
							{chips.map((c) => (
								<button
									key={c.clave}
									type='button'
									className='chip'
									onClick={() => setFiltro(c.clave, '')}
									aria-label={`Quitar filtro: ${c.texto}`}
								>
									{c.texto} ✕
								</button>
							))}
							<button type='button' className='pedidos-limpiar' onClick={limpiar}>
								Limpiar filtros
							</button>
						</div>
					)}

					{visibles.length === 0 ? (
						<div className='state'>
							<Icon name='filter' size={48} strokeWidth={1.2} />
							<h3>No hay pedidos con estos filtros</h3>
							<p>Pruebe con otro período, estado o categoría.</p>
							<button type='button' className='btn btn-ghost' onClick={limpiar}>
								Limpiar filtros
							</button>
						</div>
					) : (
						<ul className='pedidos-lista'>
							{visibles.map((pedido) => (
								<TarjetaPedido key={pedido.id} pedido={pedido} pedidoPendiente={carrito.pedido} />
							))}
						</ul>
					)}
				</>
			)}
		</main>
	);
};