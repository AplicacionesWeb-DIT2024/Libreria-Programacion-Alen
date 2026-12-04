import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useSearchParams } from 'react-router-dom';
import { Header } from './components/Header';
import { Tienda } from './pages/Tienda';
import { Login } from './pages/Login';
import { Registro } from './pages/Registro';
import { Deseados } from './pages/Deseados';
import { useCarrito } from './hooks/useCarrito';
import { useCuentaRegresiva } from './hooks/useCuentaRegresiva';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import { MisPedidos } from './pages/MisPedidos';
import { Perfil } from './pages/Perfil';
import { LibroDetalle } from './pages/LibroDetalle';
import { Notificaciones } from './pages/Notificaciones';
import { VerificarEmail } from './pages/VerificarEmail';
import { Contacto } from './pages/Contacto';
import { OlvidePassword } from './pages/OlvidePassword';
import { SesionVencida } from './components/SesionVencida';


const SoloInvitados = ({ children }) => {
	const { usuario } = useAuth();
	const [yaLogueado] = useState(Boolean(usuario));
	return yaLogueado ? <Navigate to='/' replace /> : children;
};

const RequiereSesion = ({ children }) => {
	const { usuario } = useAuth();
	const location = useLocation();
	if (!usuario) return <Navigate to='/login' replace state={{ desde: location.pathname + location.search }} />;
	return children;
};

const ScrollArriba = () => {
	const { pathname } = useLocation();
	useEffect(() => {
		window.scrollTo(0, 0);
	}, [pathname]);
	return null;
};


const AvisoPago = ({ carrito }) => {
	const [params, setParams] = useSearchParams();
	const pago = params.get('pago');
	const { pedido, pedidoVencido, completarPedido, ocultarAvisoVencido } = carrito;
	const tiempoRestante = useCuentaRegresiva(pedido?.venceEn);
	const mostrarToast = useToast();

	useEffect(() => {
		if (!pago) return;

		if (pago === 'aprobado') {
			completarPedido();
			mostrarToast('¡Pago aprobado! Su pedido fue registrado.', { duracion: 5000 });
		} else if (pago === 'pendiente') {
			completarPedido();
			mostrarToast('Su pago está en revisión. Le avisaremos cuando se acredite.', { duracion: 5000 });
		} else if (pago === 'rechazado') {
			mostrarToast('El pago no se pudo completar. Puede reintentarlo antes de que venza el pedido.', {
				tipo: 'error',
				duracion: 6000,
			});
		}

	
		setParams({}, { replace: true });
	}, [pago]);

	useEffect(() => {
		if (!pedidoVencido) return;
		mostrarToast('Venció el tiempo para pagar su pedido. Los libros siguen en su carrito: puede volver a comprarlos cuando quiera.', { tipo: 'error', duracion: 6000 });
		ocultarAvisoVencido();
	}, [pedidoVencido]);

	if (!pedido) return null;

	return (
		<div className='aviso-pago aviso-pago-error' role='status'>
			<span>
				Tiene un pago pendiente. Quedan <strong>{tiempoRestante}</strong> para completarlo, luego de ese tiempo el pedido se cancela.
			</span>
			<div className='aviso-pago-acciones'>
				<button type='button' className='btn btn-primary' onClick={() => (window.location.href = pedido.initPoint)}>
					Reintentar pago
				</button>
			</div>
		</div>
	);
};

function App() {
	const carrito = useCarrito();

	return (
		<>
			<ScrollArriba />
			<Header carrito={carrito} />
			<SesionVencida />
			<AvisoPago carrito={carrito} />

			<Routes>
				<Route path='/' element={<Tienda carrito={carrito} />} />
				<Route
					path='/login'
					element={
						<SoloInvitados>
							<Login />
						</SoloInvitados>
					}
				/>
				
				<Route
					path='/registro'
					element={
						<SoloInvitados>
							<Registro />
						</SoloInvitados>
					}
				/>
				<Route
					path='/olvide-contrasena'
					element={
						<SoloInvitados>
							<OlvidePassword />
						</SoloInvitados>
					}
				/>
				<Route 
					path='/verificar-email' 
					element={
						<RequiereSesion>
							<VerificarEmail />
						</RequiereSesion>
					} 
				/>
				<Route
					path='/deseados'
					element={
						<RequiereSesion>
							<Deseados carrito={carrito} />
						</RequiereSesion>
					}
				/>
				<Route
					path='/mis-pedidos'
					element={
						<RequiereSesion>
							<MisPedidos carrito={carrito} />
						</RequiereSesion>
					}
				/>
				<Route path='/perfil' 
					element={
						<RequiereSesion>
							<Perfil />
						</RequiereSesion>
					} 
				/>
				<Route path='/notificaciones' 
					element={
						<RequiereSesion>
							<Notificaciones />
						</RequiereSesion>
					} 
				/>
				<Route path='/libro/:id' 
					element={
						<LibroDetalle carrito={carrito} />
					} 
				/>
				<Route path='/contacto' 
					element={
						<Contacto />
					} 
				/>
				<Route path='*' element={<Navigate to='/' replace />} />
			</Routes>

			<footer className='site-footer'>
				<nav className='footer-links'>
					<Link to='/contacto'>Contacto</Link>
				</nav>
				<p>© {new Date().getFullYear()} ByteBooks · Libros de programación</p>
			</footer>
		</>
	);
}

export default App;