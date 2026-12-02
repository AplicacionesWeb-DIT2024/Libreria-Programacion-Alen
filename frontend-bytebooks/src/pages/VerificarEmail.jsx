import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useConexion } from '../hooks/useConexion';
import { enviarCodigoApi, verificarCodigoApi } from '../services/api';
import { CodigoOTP } from '../components/CodigoOTP';
import { Icon } from '../components/Icon';
import './Auth.css';
import './VerificarEmail.css';

const LARGO = 6;
const VACIO = Array(LARGO).fill('');

export const VerificarEmail = () => {
	const { usuario, token, actualizarUsuario } = useAuth();
	const mostrarToast = useToast();
	const navigate = useNavigate();
	const location = useLocation();
	const enLinea = useConexion();
	const destino = location.state?.desde ?? '/';
	const porCompra = location.state?.motivo === 'checkout';

	const [digitos, setDigitos] = useState(VACIO);
	const [error, setError] = useState('');
	const [verificando, setVerificando] = useState(false);
	const [enviando, setEnviando] = useState(false);
	const [espera, setEspera] = useState(location.state?.recienEnviado ? 60 : 0);
	const refCodigo = useRef(null);

	useEffect(() => {
		if (usuario?.emailVerificado) navigate(destino, { replace: true });
	}, [usuario?.emailVerificado, destino, navigate]);

	useEffect(() => {
		if (espera <= 0) return;
		const t = setTimeout(() => setEspera((s) => s - 1), 1000);
		return () => clearTimeout(t);
	}, [espera]);

	const verificar = async (codigo) => {
		if (codigo.length !== LARGO || verificando || !navigator.onLine) return;
		setVerificando(true);
		setError('');
		try {
			const { user } = await verificarCodigoApi(codigo, token);
			actualizarUsuario(user);
			mostrarToast('¡Listo! Su email quedó verificado.');
			navigate(destino, { replace: true });
		} catch (err) {
			setError(err.errores?.codigo?.[0] ?? err.message);
			setDigitos(VACIO);
			refCodigo.current?.enfocar();
		} finally {
			setVerificando(false);
		}
	};

	const reenviar = async () => {
		setEnviando(true);
		setError('');
		try {
			const res = await enviarCodigoApi(token);
			mostrarToast(res.message ?? 'Le enviamos un código nuevo.');
			setEspera(res.espera ?? 60);
			setDigitos(VACIO);
			refCodigo.current?.enfocar();
		} catch (err) {
			if (err.status === 429 && err.datos?.espera) setEspera(err.datos.espera);
			setError(err.message);
		} finally {
			setEnviando(false);
		}
	};

	const mmss = `${Math.floor(espera / 60)}:${String(espera % 60).padStart(2, '0')}`;

	return (
		<main className='auth-page'>
			<div className='auth-card auth-card-sm verificar-card'>
				<div className='verificar-icono'>
					<Icon name='at' size={32} />
				</div>

				<div className='auth-head'>
					<h1>Verifique su email</h1>
					<p>
						{porCompra ? 'Para finalizar la compra, ingrese' : 'Ingrese'} el código de 6 números que enviamos a{' '}
						<strong>{usuario?.email}</strong>
					</p>
				</div>

				<form
					onSubmit={(e) => {
						e.preventDefault();
						verificar(digitos.join(''));
					}}
					noValidate
				>
					<CodigoOTP
						ref={refCodigo}
						digitos={digitos}
						onChange={(nuevos) => {
							setDigitos(nuevos);
							setError('');
						}}
						onCompleto={verificar}
						error={error}
						disabled={verificando}
						autoFocus
					/>

					{error && (
						<p className='field-error verificar-error' role='alert'>
							<Icon name='alert' size={15} /> {error}
						</p>
					)}

					<button
						type='submit'
						className='btn btn-primary btn-block auth-submit'
						disabled={verificando || !enLinea || digitos.some((d) => !d)}
					>
						{!enLinea ? 'Sin conexión' : verificando ? 'Verificando…' : 'Verificar'}
					</button>
				</form>

				<div className='verificar-pie'>
					<p>¿No le llegó el código? Revise la carpeta de spam o</p>
					<button
						type='button'
						className='verificar-reenviar'
						onClick={reenviar}
						disabled={espera > 0 || enviando || !enLinea}
					>
						{enviando ? 'Enviando…' : espera > 0 ? `reenviar código (${mmss})` : 'reenviar código'}
					</button>
					<p className='verificar-otro'>
						¿El email está mal? <Link to='/perfil?seccion=cuenta'>Cambialo desde el perfil</Link>
					</p>
				</div>

				<Link to={destino} className='verificar-despues'>
					Hacerlo más tarde
				</Link>
			</div>
		</main>
	);
};