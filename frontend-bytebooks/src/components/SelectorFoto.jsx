import { useEffect, useState } from 'react';
import { ariaCampo } from './Campo';
import { FOTO_TIPOS } from '../utils/validaciones';
import './SelectorFoto.css';

const Silueta = () => (
	<svg viewBox='0 0 24 24' width='44' height='44' fill='currentColor' aria-hidden='true'>
		<circle cx='12' cy='8' r='4.2' />
		<path d='M3.5 21a8.5 8.5 0 0 1 17 0z' />
	</svg>
);


export const SelectorFoto = ({
	id = 'foto_perfil',
	archivo = null,
	fotoActual = null,
	iniciales = '',
	error,
	ayuda,
	onElegir,
	onQuitar,
	deshabilitado = false,
}) => {
	const [vistaPrevia, setVistaPrevia] = useState(null);

	useEffect(() => {
		if (!archivo) {
			setVistaPrevia(null);
			return;
		}
		const url = URL.createObjectURL(archivo);
		setVistaPrevia(url);
		return () => URL.revokeObjectURL(url);
	}, [archivo]);

	const imagen = vistaPrevia ?? fotoActual;

	const elegir = (e) => {
		const nuevo = e.target.files?.[0] ?? null;
		e.target.value = '';
		if (nuevo) onElegir(nuevo);
	};

	return (
		<div className='foto-selector'>
			<div className={`foto-avatar ${error ? 'foto-avatar-error' : ''}`}>
				{imagen ? (
					<img src={imagen} alt='Vista previa de la foto de perfil' />
				) : iniciales ? (
					<span className='foto-iniciales' aria-hidden='true'>
						{iniciales}
					</span>
				) : (
					<Silueta />
				)}
			</div>

			<div className='foto-acciones'>
				<input
					{...ariaCampo(id, error, ayuda)}
					type='file'
					accept={FOTO_TIPOS.join(',')}
					onChange={elegir}
					disabled={deshabilitado}
					className='foto-input'
				/>
				<label htmlFor={id} className={`btn btn-ghost foto-boton ${deshabilitado ? 'foto-boton-off' : ''}`}>
					{imagen ? 'Cambiar foto' : 'Elegir foto'}
				</label>
				{imagen && (
					<button type='button' className='btn btn-link foto-quitar' onClick={onQuitar} disabled={deshabilitado}>
						Quitar
					</button>
				)}
			</div>
		</div>
	);
};