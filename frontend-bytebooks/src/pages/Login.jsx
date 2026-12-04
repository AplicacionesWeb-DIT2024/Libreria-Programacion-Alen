import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Campo, InputPassword, ariaCampo } from '../components/Campo';
import { Icon } from '../components/Icon';
import { useToast } from '../context/ToastContext';
import './Auth.css';
import { useConexion } from '../hooks/useConexion';


export const Login = () => {
	const { login, sesionVencida } = useAuth();
	const enLinea = useConexion();
	const mostrarToast = useToast();
	const navigate = useNavigate();
	const location = useLocation();
	const destino = location.state?.desde ?? '/';
	const deCarrito = location.state?.motivo === 'checkout';

	const [datos, setDatos] = useState({ username: '', password: '' });
	const [errores, setErrores] = useState({});
	const [errorGeneral, setErrorGeneral] = useState('');
	const [enviando, setEnviando] = useState(false);

	const cambiar = (e) => {
		const { name, value } = e.target;
		setDatos((d) => ({ ...d, [name]: value }));
		setErrores((er) => ({ ...er, [name]: null }));
		setErrorGeneral('');
	};

	const enviar = async (e) => {
		e.preventDefault();
		const nuevos = {
			username: datos.username.trim() ? null : 'Ingrese su nombre de usuario.',
			password: datos.password ? null : 'Ingrese su contraseña.',
		};
		setErrores(nuevos);
		if (nuevos.username || nuevos.password) return;

		setEnviando(true);
		try {
			const usuario = await login(datos.username.trim(), datos.password);
			mostrarToast(`¡Hola de nuevo, ${usuario.nombre}!`);
			navigate(destino, { replace: true });
		} catch (err) {
			setErrorGeneral(err.message);
			setDatos((d) => ({ ...d, password: '' }));
		} finally {
			setEnviando(false);
		}
	};

	return (
		<main className='auth-page'>
			<div className='auth-card auth-card-sm'>
				<Link to='/' className='auth-back'>
					<Icon name='arrowLeft' size={18} /> Volver a la tienda
				</Link>

				<div className='auth-head'>
					<img src='/logo-144.webp' alt='' width='72' height='72' />
					<h1>Iniciar sesión</h1>
					<p>Ingrese a su cuenta para comprar y seguir sus pedidos.</p>
				</div>

				{deCarrito && !errorGeneral && (
					<div className='auth-info' role='status'>
						<Icon name='cart' size={20} /> Inicie sesión para finalizar su compra. Su carrito se mantiene.
					</div>
				)}

				{sesionVencida && !errorGeneral && (
					<div className='auth-alert' role='alert'>
						<Icon name='alert' size={20} /> Su sesión expiró. Inicie sesión de nuevo.
					</div>
				)}

				{errorGeneral && (
					<div className='auth-alert' role='alert'>
						<Icon name='alert' size={20} /> {errorGeneral}
					</div>
				)}

				<form onSubmit={enviar} noValidate className='auth-form'>
					<Campo id='username' label='Nombre de usuario' error={errores.username}>
						<input
							{...ariaCampo('username', errores.username)}
							type='text'
							autoComplete='username'
							autoCapitalize='none'
							spellCheck='false'
							value={datos.username}
							onChange={cambiar}
							autoFocus
						/>
					</Campo>

					<Campo id='password' label='Contraseña' error={errores.password}>
						<InputPassword
							{...ariaCampo('password', errores.password)}
							autoComplete='current-password'
							value={datos.password}
							onChange={cambiar}
						/>
					</Campo>
					<Link to='/olvide-contrasena' className='auth-olvide'>
						¿Olvidó su contraseña?
					</Link>

					<button type='submit' className='btn btn-primary btn-block auth-submit' disabled={enviando || !enLinea}>
						{!enLinea ? 'Sin conexión' : enviando ? 'Ingresando…' : 'Iniciar sesión'}
					</button>
				</form>

				<p className='auth-switch'>
					¿No tiene cuenta? <Link to='/registro' state={location.state}>Regístrese aquí</Link>
				</p>
			</div>
		</main>
	);
};
