import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDeseados } from '../context/ListaDeseadosContext';
import { CartDropdown } from './CartDropdown';
import { Icon } from './Icon';
import { fotoAvatar, inicialesDe } from '../utils/avatar';
import './Header.css';
import { BuscadorHeader } from './BuscadorHeader';
import { Campana } from './Campana';
import './BuscadorHeader.css';
import { useCerrarAlSalir } from '../hooks/useCerrarAlSalir';
import { AvisoVerificarEmail } from './AvisoVerificarEmail';
import { AvisoNotificaciones } from './AvisoNotificaciones';
import { AvisoSinConexion } from './AvisoSinConexion';

export const Header = ({ carrito }) => {
	const { usuario, logout } = useAuth();
	const mostrarToast = useToast();
	const { cantidad: cantidadDeseados } = useDeseados();
	const [carritoAbierto, setCarritoAbierto] = useState(false);
	const [menuUsuario, setMenuUsuario] = useState(false);
	const [cerrando, setCerrando] = useState(false);
	const foto = usuario?.cliente?.foto_perfil ?? null;
	const [fotoRota, setFotoRota] = useState(false);
	const refCarrito = useCerrarAlSalir(carritoAbierto, () => setCarritoAbierto(false));
	const refUsuario = useCerrarAlSalir(menuUsuario && !cerrando, () => setMenuUsuario(false));

	useEffect(() => setFotoRota(false), [foto]);

	const cerrarSesion = async () => {
		setCerrando(true);
		try {
			await logout();
			mostrarToast('Ha cerrado sesión. ¡Hasta pronto!');
		} catch (err) {
			console.error('Error al cerrar sesión', err);
			mostrarToast('No se pudo cerrar la sesión. Intente de nuevo.', { tipo: 'error' });
		} finally {
			setCerrando(false);
			setMenuUsuario(false);
		}
	};

	return (
		<>
			<header className='site-header'>
				<div className='header-inner'>
					<Link to='/' className='brand' aria-label='ByteBooks, ir al inicio'>
						<img
							src='/logo-96.webp'
							srcSet='/logo-48.webp 48w, /logo-96.webp 96w, /logo-144.webp 144w'
							sizes='(max-width: 640px) 40px, 48px'
							alt=''
							className='brand-logo'
							width='48'
							height='48'
						/>
						<span className='brand-name'>
							Byte<span>Books</span>
						</span>
					</Link>

					<BuscadorHeader />


					<div className='header-actions'>
						{usuario && <Campana />}
						<div className='cart-wrapper' ref={refCarrito}>
							<button
								type='button'
								className='icon-btn'
								onClick={() => setCarritoAbierto((v) => !v)}
								aria-expanded={carritoAbierto}
								aria-label={`Carrito, ${carrito.cantidad} productos`}
							>
								<Icon name='cart' size={24} />
								{carrito.cantidad > 0 && <span className='badge'>{carrito.cantidad}</span>}
							</button>
							{carritoAbierto && <CartDropdown carrito={carrito} onCerrar={() => setCarritoAbierto(false)} />}
						</div>

						{usuario ? (
							<div className={`user-wrapper ${cerrando ? 'is-leaving' : ''}`} ref={refUsuario}>
								<button
									type='button'
									className='user-btn'
									onClick={() => setMenuUsuario((v) => !v)}
									aria-expanded={menuUsuario}
									aria-haspopup='true'
									aria-label={`Menú de la cuenta de ${usuario.nombre}`}
								>
									<span className='avatar'>
										{foto && !fotoRota ? (
											<img src={fotoAvatar(foto)} alt='' onError={() => setFotoRota(true)} />
										) : (
											inicialesDe(usuario.nombre)
										)}
									</span>
									<span className='user-name'>{usuario.nombre}</span>
									<Icon name='chevronDown' size={16} />
								</button>
								{menuUsuario && (
									<div className='dropdown user-menu'>
										<div className='user-menu-info'>
											<strong>{usuario.nombre}</strong>
											<span>{usuario.email}</span>
										</div>
										<Link to='/perfil' className='user-menu-link' onClick={() => setMenuUsuario(false)}>
											<Icon name='userCircle' size={18} /> Ver perfil
										</Link>
										<Link to='/mis-pedidos' className='user-menu-link' onClick={() => setMenuUsuario(false)}>
											<Icon name='cart' size={18} /> Mis pedidos
										</Link>
										<Link to='/notificaciones' className='user-menu-link' onClick={() => setMenuUsuario(false)}>
											<Icon name='bell' size={18} /> Notificaciones
										</Link>
										<Link to='/deseados' className='user-menu-link' onClick={() => setMenuUsuario(false)}>
											<Icon name='heart' size={18} /> Mi lista de deseados
											{cantidadDeseados > 0 && <span className='badge badge-inline'>{cantidadDeseados}</span>}
										</Link>

										<button
											type='button'
											className='logout-btn'
											onClick={cerrarSesion}
											disabled={cerrando}
											aria-busy={cerrando}
										>
											{cerrando ? (
												<>
													<span className='spinner' aria-hidden='true' /> Cerrando sesión…
												</>
											) : (
												<>
													<Icon name='logout' size={18} /> Cerrar sesión
												</>
											)}
										</button>
									</div>
								)}
							</div>
						) : (
							<div className='auth-buttons'>
								<Link to='/login' className='btn btn-ghost btn-login' aria-label='Iniciar sesión'>
									<Icon name='user' size={18} />
									<span>Iniciar sesión</span>
								</Link>
								<Link to='/registro' className='btn btn-primary'>
									Registrarse
								</Link>
							</div>
						)}
					</div>
				</div>
			</header>
			<AvisoSinConexion />
			<AvisoVerificarEmail />
			{usuario && <AvisoNotificaciones />}
		</>
	);
	
};
