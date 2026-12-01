import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getNotificacionesApi, marcarNotificacionApi, marcarTodasNotificacionesApi } from '../services/api';
import { Icon } from '../components/Icon';
import { ItemNotificacion } from '../components/ItemNotificacion';
import '../components/Campana.css';
import './Notificaciones.css';
import { useConexion } from '../hooks/useConexion';


const POR_PAGINA = 20;

const grupoDe = (iso) => {
	const fecha = new Date(iso);
	const hoy = new Date();
	const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
	if (fecha >= inicioHoy) return 'Hoy';
	if (inicioHoy - fecha < 6 * 24 * 60 * 60 * 1000) return 'Esta semana';
	return 'Anteriores';
};

const agrupar = (lista) =>
	lista.reduce((grupos, n) => {
		const nombre = grupoDe(n.fecha);
		const ultimo = grupos.at(-1);
		if (ultimo?.nombre === nombre) ultimo.items.push(n);
		else grupos.push({ nombre, items: [n] });
		return grupos;
	}, []);

export const Notificaciones = () => {
	const { token } = useAuth();
	const enLinea = useConexion();
	const navigate = useNavigate();
	const [pestania, setPestania] = useState('todas'); 
	const [lista, setLista] = useState([]);
	const [noLeidas, setNoLeidas] = useState(0);
	const [siguiente, setSiguiente] = useState(null); 
	const [cargando, setCargando] = useState(true);
	const [cargandoMas, setCargandoMas] = useState(false);
	const [error, setError] = useState('');
	const enCurso = useRef(null);

	const soloNoLeidas = pestania === 'no-leidas';

	const cargar = useCallback(async () => {
		enCurso.current?.abort();
		const ctrl = new AbortController();
		enCurso.current = ctrl;
		setCargando(true);
		setError('');
		try {
			const data = await getNotificacionesApi(token, { porPagina: POR_PAGINA, soloNoLeidas }, ctrl.signal);
			setLista(data.notificaciones ?? []);
			setNoLeidas(data.no_leidas ?? 0);
			setSiguiente(data.siguiente ?? null);
		} catch (err) {
			if (err.name !== 'AbortError') setError(err.message);
		} finally {
			if (!ctrl.signal.aborted) setCargando(false);
		}
	}, [token, soloNoLeidas]);

	useEffect(() => {
		cargar();
		return () => enCurso.current?.abort();
	}, [cargar]);

	const cargarMas = async () => {
		if (!siguiente || cargandoMas) return;
		setCargandoMas(true);
		try {
			const data = await getNotificacionesApi(token, { porPagina: POR_PAGINA, soloNoLeidas, cursor: siguiente });
			setLista((actual) => {
				const ids = new Set(actual.map((n) => n.id));
				return [...actual, ...(data.notificaciones ?? []).filter((n) => !ids.has(n.id))];
			});
			setNoLeidas(data.no_leidas ?? 0);
			setSiguiente(data.siguiente ?? null);
		} catch (err) {
			setError(err.message);
		} finally {
			setCargandoMas(false);
		}
	};

	const abrir = (n) => {
		if (!n.leida) {
			setLista((l) => l.map((x) => (x.id === n.id ? { ...x, leida: true } : x)));
			setNoLeidas((c) => Math.max(0, c - 1));
			marcarNotificacionApi(n.id, token).catch(() => {});
		}
		if (n.url) navigate(n.url);
	};

	const marcarTodas = () => {
		setLista((l) => (soloNoLeidas ? [] : l.map((n) => ({ ...n, leida: true }))));
		setNoLeidas(0);
		setSiguiente(soloNoLeidas ? null : siguiente);
		marcarTodasNotificacionesApi(token).catch(() => cargar());
	};

	const grupos = agrupar(lista);

	return (
		<main className='notifs-page'>
            <Link to='/' className='volver-link'>
				<Icon name='arrowLeft' size={18} /> Volver al catálogo
			</Link>
			<div className='notifs-head'>
				<div>
					<h1>Notificaciones</h1>
					{!cargando && !error && (
						<p>{noLeidas === 0 ? 'Está al día' : noLeidas === 1 ? '1 sin leer' : `${noLeidas} sin leer`}</p>
					)}
				</div>
				{noLeidas > 0 && enLinea &&  (
					<button type='button' className='notif-marcar' onClick={marcarTodas}>
						Marcar todas como leídas
					</button>
				)}
			</div>

			<section className='notifs-card'>
				<div className='notifs-tabs' role='tablist' aria-label='Filtrar notificaciones'>
					{[
						['todas', 'Todas'],
						['no-leidas', noLeidas > 0 ? `No leídas (${noLeidas})` : 'No leídas'],
					].map(([id, texto]) => (
						<button
							key={id}
							type='button'
							role='tab'
							aria-selected={pestania === id}
							className={`notifs-tab ${pestania === id ? 'activa' : ''}`}
							onClick={() => setPestania(id)}
						>
							{texto}
						</button>
					))}
				</div>

				{cargando ? (
					<ul className='notif-lista' aria-busy='true'>
						{Array.from({ length: 5 }, (_, i) => (
							<li key={i} className='notifs-sk'>
								<span className='sk notifs-sk-ic' />
								<span className='notifs-sk-texto'>
									<span className='sk sk-line' />
									<span className='sk sk-line sk-short' />
								</span>
							</li>
						))}
					</ul>
				) : error ? (
					<div className='notif-vacio'>
						<Icon name='alert' size={36} strokeWidth={1.2} />
						<p>No se pudieron cargar las notificaciones</p>
						<span>{error}</span>
						<button type='button' className='btn btn-ghost' onClick={cargar}>
							Reintentar
						</button>
					</div>
				) : lista.length === 0 ? (
					<div className='notif-vacio'>
						<Icon name='bell' size={40} strokeWidth={1.2} />
						<p>{soloNoLeidas ? 'No tiene notificaciones sin leer' : 'Todavía no tiene notificaciones'}</p>
						<span>En este sector se avisará cuando cambie el estado de sus pedidos o vuelva un libro de su lista a estar disponible.</span>
					</div>
				) : (
					<>
						{grupos.map((g) => (
							<div key={g.nombre} className='notifs-grupo'>
								<h2>{g.nombre}</h2>
								<ul className='notif-lista'>
									{g.items.map((n) => (
										<li key={n.id}>
											<ItemNotificacion notificacion={n} onAbrir={abrir} />
										</li>
									))}
								</ul>
							</div>
						))}

						<div className='notifs-pie'>
							{siguiente ? (
								<button type='button' className='btn btn-ghost' onClick={cargarMas} disabled={cargandoMas}>
									{cargandoMas ? 'Cargando…' : 'Cargar más'}
								</button>
							) : (
								<span>No hay más notificaciones</span>
							)}
						</div>
					</>
				)}
			</section>
		</main>
	);
};