import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useConexion } from '../hooks/useConexion';
import { activarPush, avisarCambioPush, permisoPush, pospuestoHacePoco, posponerAviso } from '../utils/Push';
import { Icon } from './Icon';
import './AvisoNotificaciones.css';

const ESPERA = 2500;
const SIN_AVISO = ['/login', '/registro'];

export const AvisoNotificaciones = () => {
	const { token } = useAuth();
	const { pathname } = useLocation();
	const mostrarToast = useToast();
	const enLinea = useConexion();
	const [visible, setVisible] = useState(false);
	const [activando, setActivando] = useState(false);

	useEffect(() => {
		if (!token || permisoPush() !== 'default' || pospuestoHacePoco()) {
			setVisible(false);
			return;
		}
		const espera = setTimeout(() => setVisible(true), ESPERA);
		return () => clearTimeout(espera);
	}, [token]);

	if (!visible || !enLinea || SIN_AVISO.includes(pathname)) return null;

	const activar = async () => {
		setActivando(true);
		try {
			const resultado = await activarPush(token);
			if (resultado === 'granted') {
				mostrarToast('Listo: va a recibir los avisos en este dispositivo.');
			} else if (resultado === 'denied') {
				mostrarToast('Las notificaciones quedaron bloqueadas. Puede habilitarlas desde el candado de la barra de direcciones.', {
					tipo: 'error',
				});
			} else {
				posponerAviso();
			}
		} catch {
			mostrarToast('No se pudieron activar las notificaciones. Intente de nuevo desde la campana.', { tipo: 'error' });
		} finally {
			setActivando(false);
			setVisible(false);
			avisarCambioPush();
		}
	};

	const ahoraNo = () => {
		posponerAviso();
		setVisible(false);
	};

	return createPortal(
		<section className='aviso-notif' role='region' aria-label='Activar notificaciones'>
			<span className='aviso-notif-icono'>
				<Icon name='bell' size={24} />
			</span>
			<div className='aviso-notif-texto'>
				<strong>¿Desea recibir notificaciones?</strong>
				<p>
					Le avisaremos cuando cambie el estado de sus pedidos, cuando un libro de su lista de deseados vuelva a estar
					disponible y cuando lleguen libros nuevos a la tienda.
				</p>
			</div>
			<div className='aviso-notif-acciones'>
				<button type='button' className='btn btn-ghost' onClick={ahoraNo} disabled={activando}>
					Ahora no
				</button>
				<button type='button' className='btn btn-primary' onClick={activar} disabled={activando}>
					{activando ? 'Activando…' : 'Activar'}
				</button>
			</div>
		</section>,
		document.body,
	);
};
