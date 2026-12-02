import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation  } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Campo, InputPassword } from '../components/Campo';
import { useFormulario } from '../hooks/useFormulario';
import { SelectorFoto } from '../components/SelectorFoto';
import { Icon } from '../components/Icon';
import { SelectorPais } from '../components/SelectorPais';
import { CamposUbicacion } from '../components/CamposUbicacion';
import { PAIS_POR_DEFECTO, buscarPais, limpiarTelefono } from '../utils/Paises';
import {
	FECHA_MINIMA,
	aFormData,
	fechaMaximaNacimiento,
	limpiar,
	prepararRegistro,
	requisitosPassword,
	validarCampo,
	validarFoto,
} from '../utils/validaciones';
import './Auth.css';
import { useToast } from '../context/ToastContext';
import { useConexion } from '../hooks/useConexion';

const INICIAL = {
	nombre: '',
	apellido: '',
	fecha_nacimiento: '',
	pais_telefono: PAIS_POR_DEFECTO,
	telefono: '',
	username: '',
	email: '',
	password: '',
	password_confirmation: '',
	domicilio_calle: '',
	domicilio_numero: '',
	provincia_id: '',
	localidad_id: '',
	domicilio_codigo_postal: '',
};


export const Registro = () => {
	const { registrar } = useAuth();
	const enLinea = useConexion();
	const mostrarToast = useToast();
	const navigate = useNavigate();
	const formRef = useRef(null);

	const form = useFormulario(INICIAL, validarCampo);
	const { datos, errores, avisos, props, campo } = form;
	const [errorGeneral, setErrorGeneral] = useState('');
	const [enviando, setEnviando] = useState(false);
	const location = useLocation();
	const [foto, setFoto] = useState(null);

	useEffect(() => setErrorGeneral(''), [datos]);

	const elegirFoto = (archivo) => {
		const error = validarFoto(archivo);
		setErrorGeneral('');
		form.setErrores((er) => ({ ...er, foto_perfil: error }));
		if (!error) setFoto(archivo);
	};

	const quitarFoto = () => {
		setFoto(null);
		form.setErrores((er) => ({ ...er, foto_perfil: null }));
	};

	const iniciales = `${limpiar(datos.nombre)[0] ?? ''}${limpiar(datos.apellido)[0] ?? ''}`.toUpperCase();

	const enfocarPrimerError = (errs) => {
		const primero = ['foto_perfil', ...Object.keys(INICIAL)].find((c) => errs[c]);
		if (primero) formRef.current?.querySelector(`[name="${primero}"]`)?.focus();
	};

	const enviar = async (e) => {
		e.preventDefault();
		const errs = form.validarTodo();
		const errorFoto = validarFoto(foto);
		if (errorFoto) {
			errs.foto_perfil = errorFoto;
			form.setErrores(errs);
		}
		if (Object.keys(errs).length) {
			enfocarPrimerError(errs);
			return;
		}

		setEnviando(true);
		try {
			const payload = prepararRegistro(datos);
			const telefono = limpiarTelefono(datos.telefono, datos.pais_telefono);
			payload.telefono = telefono || null;
			payload.pais_telefono = telefono ? datos.pais_telefono : null;

			const nuevo = await registrar(aFormData({ ...payload, foto_perfil: foto }));
			mostrarToast(`¡Bienvenido/a, ${nuevo.nombre}! Acabamos de enviarle un código de verificación a su email.`);
			navigate('/verificar-email', {
				replace: true,
				state: { desde: location.state?.desde ?? '/', recienEnviado: true },
			});
		} catch (err) {
			if (Object.keys(err.errores ?? {}).length) {
				const delServidor = form.erroresDelServidor(err.errores);
				enfocarPrimerError(delServidor);
				setErrorGeneral(err.status === 422 ? 'Revise los campos marcados.' : err.message);
			} else {
				setErrorGeneral(err.message);
			}
		} finally {
			setEnviando(false);
		}
	};

	const requisitos = requisitosPassword(datos.password);

	const telefonoLimpio = limpiarTelefono(datos.telefono, datos.pais_telefono);
	const ayudaTelefono = telefonoLimpio ? `El número se guardará como ${buscarPais(datos.pais_telefono).prefijo} ${telefonoLimpio}`
		: 'Código de área + número, sin 0 ni 15.';

	return (
		<main className='auth-page'>
			<div className='auth-card'>
				<Link to='/' className='auth-back'>
					<Icon name='arrowLeft' size={18} /> Volver a la tienda
				</Link>

				<div className='auth-head'>
					<img src='/logo-144.webp' alt='' width='72' height='72' />
					<h1>Crear cuenta</h1>
					<p>Regístrese para comprar libros y recibirlos en su casa.</p>
				</div>

				{errorGeneral && (
					<div className='auth-alert' role='alert'>
						<Icon name='alert' size={20} /> {errorGeneral}
					</div>
				)}

				<form ref={formRef} onSubmit={enviar} noValidate className='auth-form'>
					<fieldset className='form-section'>
						<legend>Datos personales</legend>
						<Campo
							id='foto_perfil'
							label='Foto de perfil'
							opcional
							className='campo-foto'
							error={errores.foto_perfil}
							ayuda='JPG, PNG o WEBP, hasta 2 MB.'
						>
						<SelectorFoto
							archivo={foto}
							iniciales={iniciales}
							error={errores.foto_perfil}
							ayuda='JPG, PNG o WEBP, hasta 2 MB.'
							onElegir={elegirFoto}
							onQuitar={quitarFoto}
							deshabilitado={enviando}
						/>
					</Campo>
						<div className='form-grid'>
							<Campo {...campo('nombre')} label='Nombre'>
								<input {...props('nombre')} type='text' autoComplete='given-name' maxLength={255} />
							</Campo>
							<Campo {...campo('apellido')} label='Apellido'>
								<input {...props('apellido')} type='text' autoComplete='family-name' maxLength={255} />
							</Campo>
							<Campo {...campo('fecha_nacimiento')} label='Fecha de nacimiento'>
								<input
									{...props('fecha_nacimiento')}
									type='date'
									min={FECHA_MINIMA}
									max={fechaMaximaNacimiento()}
									autoComplete='bday'
								/>
							</Campo>
							<Campo
								id='telefono'
								label='Teléfono'
								opcional
								error={errores.telefono || errores.pais_telefono}
								aviso={avisos.telefono}
								ayuda={ayudaTelefono}
							>
								<div className='telefono-grupo'>
									<SelectorPais
										name='pais_telefono'
										value={datos.pais_telefono}
										onChange={form.cambiar}
										onBlur={form.salir}
										invalido={!!errores.pais_telefono}
									/>
									<input
										{...props('telefono', ayudaTelefono)}
										type='tel'
										inputMode='numeric'
										autoComplete='tel-national'
										maxLength={14}
										placeholder='Ej: 2804252123'
									/>
								</div>
							</Campo>
						</div>
					</fieldset>

					<fieldset className='form-section'>
						<legend>Tu cuenta</legend>
						<div className='form-grid'>
							<Campo {...campo('username')} label='Nombre de usuario'>
								<input
									{...props('username')}
									type='text'
									autoComplete='username'
									autoCapitalize='none'
									spellCheck='false'
								/>
							</Campo>
							<Campo {...campo('email')} label='Email'>
								<input
									{...props('email')}
									type='email'
									autoComplete='email'
									autoCapitalize='none'
									spellCheck='false'
								/>
							</Campo>
							<Campo id='password' label='Contraseña' error={errores.password}>
								<InputPassword {...props('password')} autoComplete='new-password' maxLength={72} />
								<ul className='password-rules' aria-label='Requisitos de la contraseña'>
									{requisitos.map((r) => (
										<li key={r.texto} className={r.ok ? 'ok' : ''}>
											<Icon name={r.ok ? 'check' : 'minus'} size={14} strokeWidth={2.4} /> {r.texto}
										</li>
									))}
								</ul>
							</Campo>
							<Campo id='password_confirmation' label='Repita la contraseña' error={errores.password_confirmation}>
								<InputPassword
									{...props('password_confirmation')}
									autoComplete='new-password'
									maxLength={72}
								/>
							</Campo>
						</div>
					</fieldset>

					<fieldset className='form-section'>
						<legend>Domicilio de entrega</legend>
						<div className='form-grid form-grid-address'>
							<Campo {...campo('domicilio_calle')} label='Calle' className='span-calle'>
								<input {...props('domicilio_calle')} type='text' autoComplete='address-line1' />
							</Campo>
							<Campo {...campo('domicilio_numero')} label='Número'>
								<input {...props('domicilio_numero')} type='text' maxLength={6} placeholder='1234 o S/N' />
							</Campo>
							<CamposUbicacion form={form} deshabilitado={enviando} />
						</div>
					</fieldset>

					<button type='submit' className='btn btn-primary btn-block auth-submit' disabled={enviando || !enLinea}>
						{!enLinea ? 'Sin conexión' : enviando ? 'Creando tu cuenta…' : 'Crear cuenta'}
					</button>
				</form>

				<p className='auth-switch'>
					¿Ya tiene cuenta? <Link to='/login'>Inicie sesión aquí</Link>
				</p>
			</div>
		</main>
	);
};
