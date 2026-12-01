import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getPerfilApi } from '../services/api';
import { Icon } from '../components/Icon';
import { ModalConfirmacion } from '../components/ModalConfirmacion';
import { SeccionCuenta, SeccionDomicilio, SeccionPassword, SeccionPersonales } from '../components/PerfilSecciones';
import { fotoAvatar, inicialesDe } from '../utils/avatar';
import './Auth.css';
import './Perfil.css';

const SECCIONES = [
	{ id: 'personales', titulo: 'Datos personales', icono: 'userCircle', descripcion: 'Su foto, nombre y teléfono de contacto.', Componente: SeccionPersonales },
	{ id: 'cuenta', titulo: 'Cuenta', icono: 'at', descripcion: 'Los datos con los que inicia sesión.', Componente: SeccionCuenta },
	{ id: 'domicilio', titulo: 'Domicilio', icono: 'mapPin', descripcion: 'Se usa como domicilio propio en sus próximas compras.', Componente: SeccionDomicilio },
	{ id: 'password', titulo: 'Contraseña', icono: 'lock', descripcion: 'Al cambiarla se cierra la sesión en sus otros dispositivos.', Componente: SeccionPassword },
];

const VisorFoto = ({ src, nombre, onCerrar }) => {
	const refCerrar = useRef(null);

	useEffect(() => {
		const enfocadoAntes = document.activeElement;
		refCerrar.current?.focus();
		const overflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		const tecla = (e) => e.key === 'Escape' && onCerrar();
		document.addEventListener('keydown', tecla);
		return () => {
			document.removeEventListener('keydown', tecla);
			document.body.style.overflow = overflow;
			enfocadoAntes?.focus?.();
		};
	}, [onCerrar]);

	return createPortal(
		<div
			className='visor-foto'
			role='dialog'
			aria-modal='true'
			aria-label={`Foto de perfil de ${nombre}`}
			data-ignorar-clic-afuera
			onClick={(e) => e.target === e.currentTarget && onCerrar()}
		>
			<button ref={refCerrar} type='button' className='visor-foto-cerrar' onClick={onCerrar} aria-label='Cerrar'>
				<Icon name='close' size={26} />
			</button>
			<img src={src} alt={`Foto de perfil de ${nombre}`} className='visor-foto-imagen' />
		</div>,
		document.body,
	);
};

const Banner = ({ perfil }) => {
	const foto = perfil.cliente?.foto_perfil;
	const [fotoRota, setFotoRota] = useState(false);
	const [verFoto, setVerFoto] = useState(false);
	useEffect(() => setFotoRota(false), [foto]);

	const nombre = `${perfil.name ?? ''} ${perfil.apellido ?? ''}`.trim();
	const hayFoto = foto && !fotoRota;
	const cerrar = useCallback(() => setVerFoto(false), []);

	return (
		<section className='perfil-banner'>
			{hayFoto ? (
				<button
					type='button'
					className='perfil-banner-avatar perfil-banner-avatar-boton'
					onClick={() => setVerFoto(true)}
					aria-label='Ver foto de perfil en grande'
				>
					<img src={fotoAvatar(foto, 160)} alt='' onError={() => setFotoRota(true)} />
				</button>
			) : (
				<div className='perfil-banner-avatar'>
					<span aria-hidden='true'>{inicialesDe(perfil.name ?? '', perfil.apellido ?? '')}</span>
				</div>
			)}
			<div className='perfil-banner-datos'>
				<h1>{nombre}</h1>
				<p>
					@{perfil.username} · {perfil.email}
				</p>
			</div>

			{verFoto && hayFoto && <VisorFoto src={fotoAvatar(foto, 720)} nombre={nombre} onCerrar={cerrar} />}
		</section>
	);
};

export const Perfil = () => {
	const { token, actualizarUsuario } = useAuth();
	const [params, setParams] = useSearchParams();
	const [perfil, setPerfil] = useState(null);
	const [error, setError] = useState('');
	const [intento, setIntento] = useState(0);
	const [hayCambios, setHayCambios] = useState(false);
	const navigate = useNavigate();
	const [destino, setDestino] = useState(null);

	const actual = SECCIONES.find((s) => s.id === params.get('seccion')) ?? SECCIONES[0];
	const refNav = useRef(null);

	useEffect(() => {
		const nav = refNav.current;
		const activo = nav?.querySelector('.activo');
		if (nav && activo && nav.scrollWidth > nav.clientWidth) {
			nav.scrollTo({ left: activo.offsetLeft - nav.offsetLeft - 8, behavior: 'smooth' });
		}
	}, [actual.id, perfil]);

	
	useEffect(() => {
		const ctrl = new AbortController();
		setError('');
		getPerfilApi(token, ctrl.signal)
			.then((user) => {
				setPerfil(user);
				actualizarUsuario(user);
			})
			.catch((err) => {
				if (err.name !== 'AbortError') setError(err.message);
			});
		return () => ctrl.abort();
	}, [token, intento]);

	useEffect(() => {
		if (!hayCambios) return;
		const avisar = (e) => {
			e.preventDefault();
			e.returnValue = '';
		};
		window.addEventListener('beforeunload', avisar);
		return () => window.removeEventListener('beforeunload', avisar);
	}, [hayCambios]);

	const irA = (id) => setParams({ seccion: id }, { replace: true });

	const elegir = (id) => {
		if (id === actual.id) return;
		if (hayCambios) setDestino({ seccion: id });
		else irA(id);
	};

	const salir = (ruta) => {
		if (hayCambios) setDestino({ ruta });
		else navigate(ruta);
	};

	const confirmarSalida = () => {
		const { seccion, ruta } = destino;
		setDestino(null);
		if (ruta) {
			setHayCambios(false);
			navigate(ruta);
		} else {
			irA(seccion);
		}
	};

	const Volver = (
		<button type='button' className='volver-link' onClick={() => salir('/')}>
			<Icon name='arrowLeft' size={18} /> Volver al catálogo
		</button>
	);

	const guardado = (user) => {
		setPerfil(user);
		actualizarUsuario(user);
	};

	if (error) {
		return (
			<main className='perfil-page'>
				{Volver}
				<div className='state'>
					<Icon name='alert' size={40} />
					<h3>No se pudo cargar su perfil</h3>
					<p>{error}</p>
					<button type='button' className='btn btn-ghost' onClick={() => setIntento((n) => n + 1)}>
						Reintentar
					</button>
				</div>
			</main>
		);
	}

	if (!perfil) {
		return (
			<main className='perfil-page' aria-busy='true'>
				{Volver}
				<div className='perfil-banner perfil-cargando'>
					<div className='perfil-banner-avatar sk' />
					<div className='perfil-banner-datos'>
						<div className='sk sk-line' style={{ width: 220 }} />
						<div className='sk sk-line sk-short' style={{ width: 280 }} />
					</div>
				</div>
				<p className='sr-only'>Cargando su perfil…</p>
			</main>
		);
	}

	const { Componente } = actual;

	return (
		<main className='perfil-page'>
			{Volver}
			<Banner perfil={perfil} />

			<div className='perfil-layout'>
				<nav ref={refNav} className='perfil-nav' aria-label='Secciones del perfil'>
					{SECCIONES.map((s) => (
						<button
							key={s.id}
							type='button'
							className={`perfil-nav-item ${s.id === actual.id ? 'activo' : ''}`}
							aria-current={s.id === actual.id ? 'page' : undefined}
							onClick={() => elegir(s.id)}
						>
							<Icon name={s.icono} size={20} />
							<span>{s.titulo}</span>
						</button>
					))}
				</nav>

				<section className='perfil-panel' aria-labelledby='perfil-panel-titulo'>
					<header className='perfil-panel-head'>
						<h2 id='perfil-panel-titulo'>{actual.titulo}</h2>
						<p>{actual.descripcion}</p>
					</header>
					<Componente key={actual.id} perfil={perfil} onGuardado={guardado} onCambios={setHayCambios} />
				</section>
			</div>

			<ModalConfirmacion
				abierto={destino !== null}
				titulo='Tiene cambios sin guardar'
				textoConfirmar='Salir sin guardar'
				textoCancelar='Seguir editando'
				onConfirmar={confirmarSalida}
				onCancelar={() => setDestino(null)}
			>
				<p className='modal-nota'>
					{destino?.ruta ? 'Si sale de esta página' : 'Si cambia de sección'}, los cambios de «{actual.titulo}» se van a
					perder.
				</p>
			</ModalConfirmacion>
		</main>
	);
};