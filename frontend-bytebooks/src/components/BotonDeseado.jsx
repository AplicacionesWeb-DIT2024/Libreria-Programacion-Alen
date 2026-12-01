import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDeseados } from '../context/ListaDeseadosContext';
import { useToast } from '../context/ToastContext';
import { Icon } from './Icon';
import { useConexion } from '../hooks/useConexion';


export const BotonDeseado = ({ libro }) => {
	const { usuario } = useAuth();
	const enLinea = useConexion();
	const { esDeseado, alternar } = useDeseados();
	const mostrarToast = useToast();
	const navigate = useNavigate();
	const location = useLocation();

	const activo = esDeseado(libro.id);

	const click = (e) => {
		e.stopPropagation();

		if (!usuario) {
			mostrarToast('Inicie sesión para guardar libros en su lista de deseados.');
			navigate('/login', { state: { desde: location.pathname + location.search } });
			return;
		}

		alternar(libro);
	};

	return (
		<button
			type='button'
			className={`btn-deseado ${activo ? 'activo' : ''}`}
			onClick={click}
			disabled={!enLinea}
			aria-pressed={activo}
			aria-label={
				!enLinea
					? `Sin conexión: no se puede cambiar ${libro.nombre} en la lista de deseados`
					: activo
						? `Quitar ${libro.nombre} de la lista de deseados`
						: `Agregar ${libro.nombre} a la lista de deseados`
			}
			title={
				!enLinea
					? 'Necesita conexión para cambiar la lista de deseados'
					: activo
						? 'Quitar de la lista de deseados'
						: 'Agregar a la lista de deseados'
			}
		>
			<Icon name='heart' size={20} />
		</button>
	);
};