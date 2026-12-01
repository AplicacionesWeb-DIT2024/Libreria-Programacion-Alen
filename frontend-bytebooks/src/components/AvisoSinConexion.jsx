import { useConexion } from '../hooks/useConexion';
import { Icon } from './Icon';
import './AvisoSinConexion.css';

export const AvisoSinConexion = () => {
	const enLinea = useConexion();
	if (enLinea) return null;

	return (
		<div className='aviso-offline' role='status'>
			<Icon name='wifiOff' size={18} />
			<p>
				<strong>Sin conexión.</strong> Está viendo información guardada; los precios y el stock pueden haber cambiado.
			</p>
		</div>
	);
};
