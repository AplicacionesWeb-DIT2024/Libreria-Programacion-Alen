import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useFormulario } from '../hooks/useFormulario';
import { useNavigate } from 'react-router-dom';
import { cambiarPasswordApi, editarPerfilApi } from '../services/api';
import { Campo, InputPassword } from './Campo';
import { Icon } from './Icon';
import { SelectorFoto } from './SelectorFoto';
import { SelectorPais } from './SelectorPais';
import { PAIS_POR_DEFECTO, buscarPais, limpiarTelefono } from '../utils/Paises';
import { fotoAvatar, inicialesDe } from '../utils/avatar';
import {
	PROVINCIAS,
	aFormData,
	fechaMaximaNacimiento,
	limpiar,
	requisitosPassword,
	validarCampo,
	validarFoto,
} from '../utils/validaciones';
import { useConexion } from '../hooks/useConexion';


export const formularioPersonales = (user) => {
	const enLinea = useConexion();
	const c = user.cliente ?? {};
	const pais = c.pais_telefono || PAIS_POR_DEFECTO;
	return {
		nombre: user.name ?? '',
		apellido: user.apellido ?? '',
		fecha_nacimiento: String(c.fecha_nacimiento ?? '').slice(0, 10),
		pais_telefono: pais,
		telefono: c.telefono ? limpiarTelefono(c.telefono, pais) : '',
	};
};

const formularioCuenta = (user) => ({
	username: user.username ?? '',
	email: user.email ?? '',
});

const formularioDomicilio = (user) => {
	const c = user.cliente ?? {};
	return {
		domicilio_calle: c.domicilio_calle ?? '',
		domicilio_numero: c.domicilio_numero ?? '',
		domicilio_localidad: c.domicilio_localidad ?? '',
		domicilio_provincia: c.domicilio_provincia ?? '',
		domicilio_codigo_postal: c.domicilio_codigo_postal ?? '',
	};
};

const PASSWORD_VACIO = { password_actual: '', password: '', password_confirmation: '' };


const enfocarPrimerError = (form, errores) => {
	const primero = [...form.querySelectorAll('[name]')].find((el) => errores[el.name]);
	primero?.focus();
};

const useSeccion = ({ form, modificado, onCambios }) => {
	const { token } = useAuth();
	const mostrarToast = useToast();
	const formRef = useRef(null);
	const [guardando, setGuardando] = useState(false);
	const [errorGeneral, setErrorGeneral] = useState('');

	useEffect(() => {
		onCambios(modificado);
	}, [modificado, onCambios]);

	useEffect(() => () => onCambios(false), [onCambios]);

	const guardar = async ({ erroresPropios = {}, enviar, mensajeOk }) => {
		setErrorGeneral('');
		const errs = { ...form.validarTodo(), ...erroresPropios };
		if (Object.keys(errs).length) {
			form.setErrores(errs);
			enfocarPrimerError(formRef.current, errs);
			return;
		}

		setGuardando(true);
		try {
			await enviar(token);
			mostrarToast(mensajeOk);
		} catch (err) {
			if (Object.keys(err.errores ?? {}).length) {
				const delServidor = form.erroresDelServidor(err.errores);
				enfocarPrimerError(formRef.current, delServidor);
				setErrorGeneral(err.status === 422 ? 'Revise los campos marcados.' : err.message);
			} else {
				setErrorGeneral(err.message);
			}
		} finally {
			setGuardando(false);
		}
	};

	return { formRef, guardando, errorGeneral, setErrorGeneral, guardar };
};

const ErrorGeneral = ({ mensaje }) =>
	mensaje ? (
		<div className='auth-alert' role='alert'>
			<Icon name='alert' size={20} /> {mensaje}
		</div>
	) : null;

const Acciones = ({ modificado, guardando, onDescartar, texto = 'Guardar cambios', textoGuardando = 'Guardando…' }) => {
	const enLinea = useConexion();
	return (
		<div className='perfil-acciones'>
			{!enLinea && <p className='perfil-nota'>Necesita conexión para guardar los cambios.</p>}
			{onDescartar && (
				<button type='button' className='btn btn-ghost' onClick={onDescartar} disabled={!modificado || guardando}>
					Descartar
				</button>
			)}
			<button type='submit' className='btn btn-primary' disabled={!modificado || guardando || !enLinea}>
				{guardando ? textoGuardando : texto}
			</button>
		</div>
	);
};


export const SeccionPersonales = ({ perfil, onGuardado, onCambios }) => {
	const form = useFormulario(formularioPersonales(perfil), validarCampo);
	const [archivo, setArchivo] = useState(null);
	const [eliminarFoto, setEliminarFoto] = useState(false);

	const fotoGuardada = perfil.cliente?.foto_perfil ?? null;
	const modificado = form.modificado || archivo !== null || eliminarFoto;
	const { formRef, guardando, errorGeneral, setErrorGeneral, guardar } = useSeccion({ form, modificado, onCambios });
	const { datos, errores, props } = form;

	const elegirFoto = (nuevo) => {
		const error = validarFoto(nuevo);
		form.setErrores((er) => ({ ...er, foto_perfil: error }));
		if (error) return;
		setArchivo(nuevo);
		setEliminarFoto(false);
	};

	const quitarFoto = () => {
		form.setErrores((er) => ({ ...er, foto_perfil: null }));
		if (archivo) setArchivo(null);
		else setEliminarFoto(true);
	};

	const descartar = () => {
		form.reiniciar();
		setArchivo(null);
		setEliminarFoto(false);
		setErrorGeneral('');
	};

	const enviar = (e) => {
		e.preventDefault();
		const errorFoto = validarFoto(archivo);

		guardar({
			erroresPropios: errorFoto ? { foto_perfil: errorFoto } : {},
			mensajeOk: 'Sus datos personales se guardaron.',
			enviar: async (token) => {
				const telefono = limpiarTelefono(datos.telefono, datos.pais_telefono);
				const cuerpo = {
					nombre: limpiar(datos.nombre),
					apellido: limpiar(datos.apellido),
					fecha_nacimiento: datos.fecha_nacimiento,
					telefono: telefono || '',
					pais_telefono: telefono ? datos.pais_telefono : '',
				};
				if (archivo) cuerpo.foto_perfil = archivo;
				else if (eliminarFoto) cuerpo.eliminar_foto = true;

				const { user } = await editarPerfilApi(aFormData(cuerpo), token);
				onGuardado(user);
				form.reiniciar(formularioPersonales(user));
				setArchivo(null);
				setEliminarFoto(false);
			},
		});
	};

	const telefonoLimpio = limpiarTelefono(datos.telefono, datos.pais_telefono);
	const ayudaTelefono = telefonoLimpio
		? `El número se guardará como ${buscarPais(datos.pais_telefono).prefijo} ${telefonoLimpio}`
		: 'Código de área + número, sin 0 ni 15.';
	const ayudaFoto = eliminarFoto ? 'La foto se quitará al guardar los cambios.' : 'JPG, PNG o WEBP, hasta 2 MB.';

	return (
		<form ref={formRef} onSubmit={enviar} noValidate>
			<ErrorGeneral mensaje={errorGeneral} />

			<Campo id='foto_perfil' label='Foto de perfil' opcional error={errores.foto_perfil} ayuda={ayudaFoto} className='campo-foto'>
				<SelectorFoto
					archivo={archivo}
					fotoActual={eliminarFoto ? null : fotoAvatar(fotoGuardada, 192)}
					iniciales={inicialesDe(datos.nombre, datos.apellido)}
					error={errores.foto_perfil}
					ayuda={ayudaFoto}
					onElegir={elegirFoto}
					onQuitar={quitarFoto}
					deshabilitado={guardando}
				/>
			</Campo>

			<div className='form-grid'>
				<Campo id='nombre' label='Nombre' error={errores.nombre}>
					<input {...props('nombre')} type='text' autoComplete='given-name' />
				</Campo>
				<Campo id='apellido' label='Apellido' error={errores.apellido}>
					<input {...props('apellido')} type='text' autoComplete='family-name' />
				</Campo>
				<Campo id='fecha_nacimiento' label='Fecha de nacimiento' error={errores.fecha_nacimiento} ayuda='Debe ser mayor de 18 años.'>
					<input
						{...props('fecha_nacimiento', 'Debe ser mayor de 18 años.')}
						type='date'
						min='1900-01-01'
						max={fechaMaximaNacimiento()}
						autoComplete='bday'
					/>
				</Campo>
				<Campo id='telefono' label='Teléfono' opcional error={errores.telefono || errores.pais_telefono} ayuda={ayudaTelefono}>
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
							inputMode='tel'
							autoComplete='tel-national'
							placeholder='Ej: 2804252123'
						/>
					</div>
				</Campo>
			</div>

			<Acciones modificado={modificado} guardando={guardando} onDescartar={descartar} />
		</form>
	);
};


export const SeccionCuenta = ({ perfil, onGuardado, onCambios }) => {
	const navigate = useNavigate();
	const form = useFormulario(formularioCuenta(perfil), validarCampo);
	const { formRef, guardando, errorGeneral, setErrorGeneral, guardar } = useSeccion({
		form,
		modificado: form.modificado,
		onCambios,
	});
	const { datos, errores, props } = form;

	const enviar = (e) => {
		e.preventDefault();
		guardar({
			mensajeOk: 'Los datos de su cuenta se han guardado correctamente.',
			enviar: async (token) => {
				const { user, verificar_email: verificarEmail } = await editarPerfilApi(
					{ username: limpiar(datos.username), email: String(datos.email).trim().toLowerCase() },
					token,
				);
				onGuardado(user);
				form.reiniciar(formularioCuenta(user));
				if (verificarEmail) {
					navigate('/verificar-email', { state: { desde: '/perfil?seccion=cuenta', recienEnviado: true } });
				}
			},
		});
	};

	const descartar = () => {
		form.reiniciar();
		setErrorGeneral('');
	};

	return (
		<form ref={formRef} onSubmit={enviar} noValidate>
			<ErrorGeneral mensaje={errorGeneral} />
			<div className='form-grid'>
				<Campo id='username' label='Nombre de usuario' error={errores.username} ayuda='Entre 4 y 50 caracteres: letras, números, . _ -'>
					<input
						{...props('username', 'Entre 4 y 50 caracteres: letras, números, . _ -')}
						type='text'
						autoComplete='username'
						autoCapitalize='none'
						spellCheck='false'
					/>
				</Campo>
				<Campo id='email' label='Email' error={errores.email}>
					<input {...props('email')} type='email' autoComplete='email' autoCapitalize='none' spellCheck='false' />
				</Campo>
			</div>
			<Acciones modificado={form.modificado} guardando={guardando} onDescartar={descartar} />
		</form>
	);
};


export const SeccionDomicilio = ({ perfil, onGuardado, onCambios }) => {
	const form = useFormulario(formularioDomicilio(perfil), validarCampo);
	const { formRef, guardando, errorGeneral, setErrorGeneral, guardar } = useSeccion({
		form,
		modificado: form.modificado,
		onCambios,
	});
	const { datos, errores, props } = form;

	const enviar = (e) => {
		e.preventDefault();
		guardar({
			mensajeOk: 'Su domicilio se ha guardado correctamente.',
			enviar: async (token) => {
				const cuerpo = Object.fromEntries(Object.entries(datos).map(([k, v]) => [k, limpiar(v)]));
				const { user } = await editarPerfilApi(cuerpo, token);
				onGuardado(user);
				form.reiniciar(formularioDomicilio(user));
			},
		});
	};

	const descartar = () => {
		form.reiniciar();
		setErrorGeneral('');
	};

	return (
		<form ref={formRef} onSubmit={enviar} noValidate>
			<ErrorGeneral mensaje={errorGeneral} />
			<div className='form-grid form-grid-address'>
				<Campo id='domicilio_calle' label='Calle' error={errores.domicilio_calle} className='span-calle'>
					<input {...props('domicilio_calle')} type='text' autoComplete='address-line1' />
				</Campo>
				<Campo id='domicilio_numero' label='Número' error={errores.domicilio_numero}>
					<input {...props('domicilio_numero')} type='text' placeholder='1234 o S/N' />
				</Campo>
				<Campo id='domicilio_localidad' label='Localidad' error={errores.domicilio_localidad} className='span-2'>
					<input {...props('domicilio_localidad')} type='text' autoComplete='address-level2' />
				</Campo>
				<Campo id='domicilio_provincia' label='Provincia' error={errores.domicilio_provincia} className='span-2'>
					<div className='select-wrap'>
						<select {...props('domicilio_provincia')} autoComplete='address-level1'>
							<option value=''>Elija su provincia</option>
							{PROVINCIAS.map((p) => (
								<option key={p} value={p}>
									{p}
								</option>
							))}
						</select>
						<Icon name='chevronDown' size={16} className='select-arrow' />
					</div>
				</Campo>
				<Campo id='domicilio_codigo_postal' label='Código postal' error={errores.domicilio_codigo_postal}>
					<input
						{...props('domicilio_codigo_postal')}
						type='text'
						inputMode='numeric'
						maxLength={4}
						autoComplete='postal-code'
						placeholder='Ej: 1425'
					/>
				</Campo>
			</div>
			<p className='perfil-nota'>Los pedidos ya hechos conservan el domicilio con el que se compraron.</p>
			<Acciones modificado={form.modificado} guardando={guardando} onDescartar={descartar} />
		</form>
	);
};


const validarPassword = (campo, datos) => {
	if (campo === 'password_actual') return datos.password_actual ? null : 'Ingrese su contraseña actual.';
	if (campo === 'password' && datos.password && datos.password === datos.password_actual) {
		return 'La nueva contraseña tiene que ser distinta de la actual.';
	}
	return validarCampo(campo, datos);
};

export const SeccionPassword = ({ onCambios }) => {
	const form = useFormulario(PASSWORD_VACIO, validarPassword);
	const { formRef, guardando, errorGeneral, guardar } = useSeccion({ form, modificado: form.modificado, onCambios });
	const { datos, errores, props } = form;

	const enviar = (e) => {
		e.preventDefault();
		guardar({
			mensajeOk: 'Su contraseña se cambió. Se cerró la sesión en sus otros dispositivos.',
			enviar: async (token) => {
				await cambiarPasswordApi(datos, token);
				form.reiniciar(PASSWORD_VACIO);
			},
		});
	};

	return (
		<form ref={formRef} onSubmit={enviar} noValidate>
			<ErrorGeneral mensaje={errorGeneral} />
			<div className='form-grid'>
				<Campo id='password_actual' label='Contraseña actual' error={errores.password_actual} className='span-todo'>
					<InputPassword {...props('password_actual')} autoComplete='current-password' maxLength={72} />
				</Campo>
				<Campo id='password' label='Nueva contraseña' error={errores.password}>
					<InputPassword {...props('password')} autoComplete='new-password' maxLength={72} />
					<ul className='password-rules' aria-label='Requisitos de la contraseña'>
						{requisitosPassword(datos.password).map((r) => (
							<li key={r.texto} className={r.ok ? 'ok' : ''}>
								<Icon name={r.ok ? 'check' : 'minus'} size={14} strokeWidth={2.4} /> {r.texto}
							</li>
						))}
					</ul>
				</Campo>
				<Campo id='password_confirmation' label='Repita la nueva contraseña' error={errores.password_confirmation}>
					<InputPassword {...props('password_confirmation')} autoComplete='new-password' maxLength={72} />
				</Campo>
			</div>
			<Acciones
				modificado={form.modificado}
				guardando={guardando}
				texto='Cambiar contraseña'
				textoGuardando='Cambiando…'
			/>
		</form>
	);
};