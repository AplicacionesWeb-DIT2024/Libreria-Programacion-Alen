import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCerrarAlSalir } from '../hooks/useCerrarAlSalir';
import { useNotificaciones } from '../hooks/useNotificaciones';
import { activarPush, avisarCambioPush, estaSuscripto, permisoPush, sincronizarPush } from '../utils/Push';
import { Icon } from './Icon';
import { ItemNotificacion } from './ItemNotificacion';
import './Campana.css';
import { useConexion } from '../hooks/useConexion';

const esIphoneSinInstalar = () =>
	/iphone|ipad|ipod/i.test(navigator.userAgent) && !window.matchMedia('(display-mode: standalone)').matches;


const ActivarPush = ({ token }) => {
	const mostrarToast = useToast();
	const enLinea = useConexion();
	const [estado, setEstado] = useState('cargando'); 
	const [activando, setActivando] = useState(false);

	const revisar = useCallback(async () => {
		const permiso = permisoPush();
		if (permiso === 'no-soportado') return setEstado(esIphoneSinInstalar() ? 'iphone' : 'nada');
		if (permiso === 'denied') return setEstado('bloqueadas');
		setEstado(permiso === 'granted' && (await estaSuscripto()) ? 'activas' : 'pedir');
	}, []);

	useEffect(() => {
		revisar();
		window.addEventListener('push-estado', revisar);
		return () => window.removeEventListener('push-estado', revisar);
	}, [revisar]);

	const activar = async () => {
		setActivando(true);
		try {
			const resultado = await activarPush(token);
			if (resultado === 'granted') mostrarToast('Listo: va a recibir los avisos en este dispositivo.');
		} catch {
			mostrarToast('No se pudieron activar las notificaciones. Intente de nuevo.', { tipo: 'error' });
		} finally {
			setActivando(false);
			avisarCambioPush();
		}
	};
	if (!enLinea) return null;
	if (estado === 'pedir') {
		return (
			<div className='notif-activar'>
				<Icon name='bell' size={20} />
				<p>Reciba los avisos aunque la tienda esté cerrada.</p>
				<button type='button' className='btn btn-ghost notif-activar-btn' onClick={activar} disabled={activando}>
					{activando ? 'Activando…' : 'Activar'}
				</button>
			</div>
		);
	}
	if (estado === 'bloqueadas') {
		return (
			<p className='notif-ayuda'>
				Las notificaciones están bloqueadas en este navegador. Puede habilitarlas desde el candado que está junto a la
				dirección de la página.
			</p>
		);
	}
	if (estado === 'iphone') {
		return (
			<p className='notif-ayuda'>
				En iPhone: toque <strong>Compartir → Agregar a inicio</strong> y abra la tienda desde ese ícono para recibir
				avisos.
			</p>
		);
	}
	return null;
};


export const Campana = () => {
	const { token } = useAuth();
	const enLinea = useConexion();
	const navigate = useNavigate();
	const [abierta, setAbierta] = useState(false);
	const cerrar = useCallback(() => setAbierta(false), []);
	const ref = useCerrarAlSalir(abierta, cerrar);
	const { lista, noLeidas, cargando, recargar, marcarLeida, marcarTodas } = useNotificaciones(token);

	useEffect(() => {
		if (token) sincronizarPush(token).catch(() => {});
	}, [token]);

	const abrir = () => {
		setAbierta((v) => !v);
		if (!abierta) recargar();
	};

	const ir = (n) => {
		if (!n.leida) marcarLeida(n.id);
		setAbierta(false);
		if (n.url) navigate(n.url);
	};

	return (
		<div className='notif-wrapper' ref={ref}>
			<button
				type='button'
				className='icon-btn'
				onClick={abrir}
				aria-expanded={abierta}
				aria-haspopup='true'
				aria-label={noLeidas > 0 ? `Notificaciones, ${noLeidas} sin leer` : 'Notificaciones'}
			>
				<Icon name='bell' size={24} />
				{noLeidas > 0 && <span className='badge'>{noLeidas > 9 ? '9+' : noLeidas}</span>}
			</button>

			{abierta && (
				<div className='dropdown notif-dropdown'>
					<div className='notif-head'>
						<h2>Notificaciones</h2>
						{noLeidas > 0 && enLinea && (
							<button type='button' className='notif-marcar' onClick={marcarTodas}>
								Marcar todas como leídas
							</button>
						)}
					</div>

					<ActivarPush token={token} />

					{cargando && lista.length === 0 ? (
						<div className='notif-vacio'>
							<span className='spinner' aria-hidden='true' /> Cargando…
						</div>
					) : lista.length === 0 ? (
						<div className='notif-vacio'>
							<Icon name='bell' size={36} strokeWidth={1.2} />
							<p>No tiene notificaciones</p>
							<span>En este sector se le avisará cuando cambie el estado de sus pedidos o vuelva a estar disponible un libro de su lista de deseados.</span>
						</div>
					) : (
						<ul className='notif-lista'>
							{lista.map((n) => (
								<li key={n.id}>
									<ItemNotificacion notificacion={n} onAbrir={ir} />
								</li>
							))}
						</ul>
					)}

					{lista.length > 0 && (
						<button
							type='button'
							className='notif-ver-todas'
							onClick={() => {
								setAbierta(false);
								navigate('/notificaciones');
							}}
						>
							Ver todas las notificaciones <Icon name='arrowLeft' size={16} className='girar' />
						</button>
					)}
				</div>
			)}
		</div>
	);
};