import { useRef } from 'react';
import { useLocalidades, useProvincias } from '../hooks/useUbicaciones';
import { Campo } from './Campo';
import { Icon } from './Icon';
import { SelectorLocalidad } from './SelectorLocalidad';


export const CamposUbicacion = ({ form, deshabilitado }) => {
	const { datos, errores, props, campo } = form;
	const provincias = useProvincias();
	const localidades = useLocalidades(datos.provincia_id); 
	const ultimoSugerido = useRef(null);

	const cpEsAutomatico = () => {
		const cp = datos.domicilio_codigo_postal;
		const anterior = localidades.lista.find((l) => String(l.id) === String(datos.localidad_id));
		return !cp || cp === ultimoSugerido.current || cp === anterior?.codigo_postal;
	};

	const elegirProvincia = (e) => {
		const cambios = { provincia_id: e.target.value, localidad_id: '' };
		if (cpEsAutomatico()) cambios.domicilio_codigo_postal = '';
		ultimoSugerido.current = null;
		form.asignar(cambios);
	};

	const elegirLocalidad = (localidad) => {
		const cambios = { localidad_id: localidad ? String(localidad.id) : '' };
		if (localidad?.codigo_postal && cpEsAutomatico()) {
			cambios.domicilio_codigo_postal = localidad.codigo_postal;
			ultimoSugerido.current = localidad.codigo_postal;
		}
		form.asignar(cambios);
	};

	const errorLocalidad = errores.localidad_id;

	const avisarFaltaProvincia = () => {
		form.salir({ target: { name: 'provincia_id' } });
		document.getElementById('provincia_id')?.focus();
	};

	return (
		<>
			<Campo {...campo('provincia_id')} label='Provincia' className='span-2'>
				<div className='select-wrap'>
					<select
						{...props('provincia_id')}
						onChange={elegirProvincia}
						autoComplete='address-level1'
						disabled={deshabilitado || provincias.cargando || Boolean(provincias.error)}
					>
						<option value=''>{provincias.cargando ? 'Cargando provincias…' : 'Elija su provincia'}</option>
						{provincias.lista.map((p) => (
							<option key={p.id} value={String(p.id)}>
								{p.nombre}
							</option>
						))}
					</select>
					<Icon name='chevronDown' size={16} className='select-arrow' />
				</div>
				{provincias.error && (
					<p className='selector-localidad-error'>
						No se pudieron cargar las provincias.{' '}
						<button type='button' onClick={provincias.reintentar}>
							Reintentar
						</button>
					</p>
				)}
			</Campo>

			<Campo {...campo('localidad_id')} label='Localidad' className='span-2'>
				<SelectorLocalidad
					id='localidad_id'
					name='localidad_id'
					provinciaId={datos.provincia_id}
					value={datos.localidad_id}
					onElegir={elegirLocalidad}
					onBlur={form.salir}
					invalido={Boolean(errorLocalidad)}
					describedBy={errorLocalidad ? 'localidad_id-error' : 'localidad_id-help'}
					deshabilitado={deshabilitado}
					onSinProvincia={avisarFaltaProvincia}
				/>
			</Campo>

			<Campo {...campo('domicilio_codigo_postal')} label='Código postal'>
				<input
					{...props('domicilio_codigo_postal')}
					type='text'
					inputMode='numeric'
					maxLength={4}
					autoComplete='postal-code'
					placeholder='Ej: 9100'
				/>
			</Campo>
		</>
	);
};
