import { Icon } from './Icon';

const ICONOS = {
	pago: { nombre: 'checkCircle', clase: 'notif-ic-ok' },
	rechazo: { nombre: 'xCircle', clase: 'notif-ic-error' },
	preparacion: { nombre: 'archiveBox', clase: 'notif-ic-ok' },
	camino: { nombre: 'truck', clase: 'notif-ic-ok' },
	entregado: { nombre: 'check', clase: 'notif-ic-ok' },
	deseado: { nombre: 'heart', clase: 'notif-ic-deseado' },
};

export const hace = (iso) => {
	const fecha = new Date(iso);
	const min = Math.floor((Date.now() - fecha.getTime()) / 60000);
	if (min < 1) return 'Recién';
	if (min < 60) return `Hace ${min} min`;
	const horas = Math.floor(min / 60);
	if (horas < 24) return `Hace ${horas} h`;
	if (horas < 48) return 'Ayer';
	return fecha.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' });
};

export const ItemNotificacion = ({ notificacion: n, onAbrir }) => {
	const icono = ICONOS[n.icono] ?? { nombre: 'bell', clase: '' };
	return (
		<button type='button' className={`notif-item ${n.leida ? '' : 'no-leida'}`} onClick={() => onAbrir(n)}>
			<span className={`notif-ic ${icono.clase}`}>
				<Icon name={icono.nombre} size={18} />
			</span>
			<span className='notif-texto'>
				<strong>{n.titulo}</strong>
				<span>{n.mensaje}</span>
				<time dateTime={n.fecha}>{hace(n.fecha)}</time>
			</span>
			{!n.leida && <span className='notif-punto' aria-label='Sin leer' />}
		</button>
	);
};