import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Icon } from './Icon';
import './AvisoVerificarEmail.css';

const SIN_AVISO = ['/verificar-email', '/login', '/registro'];

export const AvisoVerificarEmail = () => {
	const { usuario } = useAuth();
	const location = useLocation();

	if (usuario?.emailVerificado !== false || SIN_AVISO.includes(location.pathname)) return null;

	return (
		<div className='aviso-verificar' role='status'>
			<Icon name='alert' size={18} />
			<p>Verifique su email para poder comprar.</p>
			<Link to='/verificar-email' state={{ desde: location.pathname + location.search }}>
				Verificar ahora
			</Link>
		</div>
	);
};