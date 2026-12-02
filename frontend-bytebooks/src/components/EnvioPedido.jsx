import { useRef } from 'react';
import { Campo, ariaCampo } from './Campo';
import { Icon } from './Icon';
import { SelectorLocalidad } from './SelectorLocalidad';
import { useLocalidades, useProvincias } from '../hooks/useUbicaciones';
import { filtrarCampo } from '../utils/validaciones';
import './EnvioPedido.css';


export const DOMICILIO_VACIO = {
	domicilio_calle: '',
	domicilio_numero: '',
	provincia_id: '',
	domicilio_provincia: '',
	localidad_id: '',
	domicilio_localidad: '',
	domicilio_codigo_postal: '',
};

export const domicilioDelCliente = (cliente) => ({
	domicilio_calle: cliente?.domicilio_calle ?? '',
	domicilio_numero: cliente?.domicilio_numero ?? '',
	domicilio_localidad: cliente?.domicilio_localidad ?? '',
	domicilio_provincia: cliente?.domicilio_provincia ?? '',
	domicilio_codigo_postal: cliente?.domicilio_codigo_postal ?? '',
});

export const limpiarDomicilio = (d) =>
	Object.fromEntries(Object.entries(d).map(([k, v]) => [k, String(v ?? '').replace(/\s+/g, ' ').trim()]));

export const textoDomicilio = (d) =>
	`${d.domicilio_calle} ${d.domicilio_numero}, ${d.domicilio_localidad}, ${d.domicilio_provincia} (${d.domicilio_codigo_postal})`;

export const domicilioCompleto = (d) => Object.values(d).every((v) => String(v).trim() !== '');

export const validarDomicilio = (d) => {
	const errores = {};
	if (!d.domicilio_calle) errores.domicilio_calle = 'Ingrese la calle.';
	else if (d.domicilio_calle.length > 255) errores.domicilio_calle = 'La calle no puede superar los 255 caracteres.';
	else if (!/^[\p{L}\d][\p{L}\d\s.-]*$/u.test(d.domicilio_calle))
		errores.domicilio_calle = 'La calle solo puede tener letras, números, espacios, puntos y guiones.';

	if (!d.domicilio_numero) errores.domicilio_numero = 'Ingrese el número.';
	else if (!/^(\d{1,6}|S\/N)$/.test(d.domicilio_numero))
		errores.domicilio_numero = 'Use solo números (hasta 6), o S/N si no tiene número.';

	if (!d.provincia_id) errores.domicilio_provincia = 'Elija la provincia.';
	else if (!d.localidad_id) errores.domicilio_localidad = 'Elija la localidad de la lista.';

	if (!/^\d{4}$/.test(d.domicilio_codigo_postal)) errores.domicilio_codigo_postal = 'El código postal debe tener 4 números.';

	return errores;
};

export const CAMPOS_DOMICILIO = [
	'domicilio_calle',
	'domicilio_numero',
	'domicilio_codigo_postal',
	'domicilio_provincia',
	'domicilio_localidad',
];
export const idCampoEnvio = (campo) => `envio_${campo}`;

export const EnvioPedido = ({ cliente, tipo, onTipo, otro, onCambiarOtro, errores = {}, deshabilitado = false }) => {
	const provincias = useProvincias();
	const localidades = useLocalidades(otro.provincia_id);
	const ultimoSugerido = useRef(null);

	const props = (campo) => ({
		...ariaCampo(idCampoEnvio(campo), errores[campo]),
		value: otro[campo],
		onChange: (e) => onCambiarOtro(campo, filtrarCampo(campo, e.target.value).valor),
		disabled: deshabilitado,
	});

	const cpEsAutomatico = () => {
		const cp = otro.domicilio_codigo_postal;
		const anterior = localidades.lista.find((l) => String(l.id) === String(otro.localidad_id));
		return !cp || cp === ultimoSugerido.current || cp === anterior?.codigo_postal;
	};

	const elegirProvincia = (e) => {
		const id = e.target.value;
		const nombre = provincias.lista.find((p) => String(p.id) === id)?.nombre ?? '';
		if (cpEsAutomatico()) onCambiarOtro('domicilio_codigo_postal', '');
		ultimoSugerido.current = null;
		onCambiarOtro('provincia_id', id);
		onCambiarOtro('domicilio_provincia', nombre);
		onCambiarOtro('localidad_id', '');
		onCambiarOtro('domicilio_localidad', '');
	};

	const elegirLocalidad = (localidad) => {
		if (localidad?.codigo_postal && cpEsAutomatico()) {
			onCambiarOtro('domicilio_codigo_postal', localidad.codigo_postal);
			ultimoSugerido.current = localidad.codigo_postal;
		}
		onCambiarOtro('localidad_id', localidad ? String(localidad.id) : '');
		onCambiarOtro('domicilio_localidad', localidad?.nombre ?? '');
	};

	const idProvincia = idCampoEnvio('domicilio_provincia');
	const idLocalidad = idCampoEnvio('domicilio_localidad');

	return (
		<fieldset className='envio'>
			<legend className='envio-pregunta'>¿Dónde lo enviamos?</legend>

			<label className={`envio-opcion ${tipo === 'propio' ? 'elegida' : ''}`}>
				<input
					type='radio'
					name='tipo-envio'
					value='propio'
					checked={tipo === 'propio'}
					onChange={() => onTipo('propio')}
					disabled={deshabilitado}
				/>
				<span>
					<strong>A mi domicilio</strong>
					<small>{textoDomicilio(domicilioDelCliente(cliente))}</small>
				</span>
			</label>

			<label className={`envio-opcion ${tipo === 'otro' ? 'elegida' : ''}`}>
				<input
					type='radio'
					name='tipo-envio'
					value='otro'
					checked={tipo === 'otro'}
					onChange={() => onTipo('otro')}
					disabled={deshabilitado}
				/>
				<span>
					<strong>A otra dirección</strong>
					<small>Por ejemplo, su trabajo o la casa de alguien a quien le hace un regalo.</small>
				</span>
			</label>

			{tipo === 'otro' && (
				<div className='envio-form'>
					<Campo id={idCampoEnvio('domicilio_calle')} label='Calle' error={errores.domicilio_calle} className='envio-calle'>
						<input {...props('domicilio_calle')} type='text' autoComplete='shipping address-line1' />
					</Campo>
					<Campo id={idCampoEnvio('domicilio_numero')} label='Número' error={errores.domicilio_numero}>
						<input {...props('domicilio_numero')} type='text' maxLength={6} placeholder='1234 o S/N' />
					</Campo>
					<Campo id={idCampoEnvio('domicilio_codigo_postal')} label='Código postal' error={errores.domicilio_codigo_postal}>
						<input
							{...props('domicilio_codigo_postal')}
							type='text'
							inputMode='numeric'
							maxLength={4}
							autoComplete='shipping postal-code'
							placeholder='Ej: 9100'
						/>
					</Campo>

					<Campo id={idProvincia} label='Provincia' error={errores.domicilio_provincia} className='envio-provincia'>
						<div className='select-wrap'>
							<select
								{...ariaCampo(idProvincia, errores.domicilio_provincia)}
								value={otro.provincia_id}
								onChange={elegirProvincia}
								autoComplete='shipping address-level1'
								disabled={deshabilitado || provincias.cargando || Boolean(provincias.error)}
							>
								<option value=''>{provincias.cargando ? 'Cargando provincias…' : 'Elija la provincia'}</option>
								{provincias.lista.map((p) => (
									<option key={p.id} value={String(p.id)}>
										{p.nombre}
									</option>
								))}
							</select>
							<Icon name='chevronDown' size={16} className='select-arrow' />
						</div>
					</Campo>

					<Campo id={idLocalidad} label='Localidad' error={errores.domicilio_localidad} className='envio-provincia'>
						<SelectorLocalidad
							id={idLocalidad}
							name={idLocalidad}
							provinciaId={otro.provincia_id}
							value={otro.localidad_id}
							onElegir={elegirLocalidad}
							invalido={Boolean(errores.domicilio_localidad)}
							describedBy={errores.domicilio_localidad ? `${idLocalidad}-error` : undefined}
							deshabilitado={deshabilitado}
							onSinProvincia={() => document.getElementById(idProvincia)?.focus()}
						/>
					</Campo>
				</div>
			)}
		</fieldset>
	);
};