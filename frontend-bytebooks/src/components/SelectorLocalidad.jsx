import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocalidades } from '../hooks/useUbicaciones';
import { sinTildes } from '../utils/libros';
import { Icon } from './Icon';
import './SelectorLocalidad.css';

const MAX_RESULTADOS = 60;


export const SelectorLocalidad = ({
	id,
	name,
	provinciaId,
	value,
	onElegir,
	onBlur,
	invalido,
	deshabilitado,
	describedBy,
	onSinProvincia,
}) => {
	const { lista, cargando, error, reintentar } = useLocalidades(provinciaId);
	const idLista = useId();
	const refInput = useRef(null);
	const refLista = useRef(null);

	const elegida = useMemo(() => lista.find((l) => String(l.id) === String(value)) ?? null, [lista, value]);

	const [texto, setTexto] = useState('');
	const [abierta, setAbierta] = useState(false);
	const [activa, setActiva] = useState(0);

	useEffect(() => {
		setTexto(elegida?.nombre ?? '');
	}, [elegida]);

	const repetidos = useMemo(() => {
		const cuenta = new Map();
		lista.forEach((l) => cuenta.set(l.nombre, (cuenta.get(l.nombre) ?? 0) + 1));
		return cuenta;
	}, [lista]);

	const normalizada = useMemo(() => lista.map((l) => ({ ...l, clave: sinTildes(l.nombre) })), [lista]);

	const resultados = useMemo(() => {
		const q = sinTildes(texto);
		if (!q || q === sinTildes(elegida?.nombre)) return normalizada.slice(0, MAX_RESULTADOS);
		const empiezan = normalizada.filter((l) => l.clave.startsWith(q));
		const contienen = normalizada.filter((l) => !l.clave.startsWith(q) && l.clave.includes(q));
		return [...empiezan, ...contienen].slice(0, MAX_RESULTADOS);
	}, [texto, normalizada, elegida]);

	useEffect(() => setActiva(0), [texto]);

	useEffect(() => {
		if (!abierta) return;
		refLista.current?.querySelector(`[data-indice="${activa}"]`)?.scrollIntoView({ block: 'nearest' });
	}, [activa, abierta]);

	const elegir = (localidad) => {
		onElegir(localidad);
		setTexto(localidad?.nombre ?? '');
		setAbierta(false);
	};

	const tecla = (e) => {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			setAbierta(true);
			setActiva((i) => Math.min(i + 1, resultados.length - 1));
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			setActiva((i) => Math.max(i - 1, 0));
		} else if (e.key === 'Enter' && abierta && resultados[activa]) {
			e.preventDefault();
			elegir(resultados[activa]);
		} else if (e.key === 'Escape' && abierta) {
			e.preventDefault();
			setAbierta(false);
			setTexto(elegida?.nombre ?? '');
		}
	};

	const salir = (e) => {
		if (refLista.current?.contains(e.relatedTarget)) return;
		setAbierta(false);
		if (sinTildes(texto) !== sinTildes(elegida?.nombre)) {
			if (texto.trim() && resultados.length === 1) elegir(resultados[0]);
			else setTexto(elegida?.nombre ?? '');
		}
		onBlur?.({ target: { name } });
	};

	const sinProvincia = !provinciaId;
	const placeholder = sinProvincia
		? 'Primero elija la provincia'
		: cargando
			? 'Cargando localidades…'
			: 'Escriba para buscar…';

	return (
		<div className='selector-localidad'>
			<div className='selector-localidad-campo' onClick={sinProvincia ? onSinProvincia : undefined}>
				<Icon name='search' size={18} className='selector-localidad-lupa' />
				<input
					ref={refInput}
					id={id}
					name={name}
					type='text'
					role='combobox'
					aria-autocomplete='list'
					aria-expanded={abierta}
					aria-controls={idLista}
					aria-activedescendant={abierta && resultados[activa] ? `${idLista}-${activa}` : undefined}
					aria-invalid={Boolean(invalido)}
					aria-describedby={describedBy}
					autoComplete='off'
					spellCheck='false'
					placeholder={placeholder}
					disabled={deshabilitado || sinProvincia || cargando || Boolean(error)}
					value={texto}
					onChange={(e) => {
						setTexto(e.target.value);
						setAbierta(true);
						if (elegida && !e.target.value.trim()) onElegir(null);
					}}
					onFocus={() => setAbierta(true)}
					onClick={() => setAbierta(true)}
					onKeyDown={tecla}
					onBlur={salir}
				/>
			</div>

			{error && (
				<p className='selector-localidad-error'>
					No se pudieron cargar las localidades.{' '}
					<button type='button' onClick={reintentar}>
						Reintentar
					</button>
				</p>
			)}

			{abierta && !sinProvincia && !cargando && !error && (
				<ul ref={refLista} id={idLista} role='listbox' className='selector-localidad-lista'>
					{resultados.length === 0 ? (
						<li className='selector-localidad-vacio' role='presentation'>
							No encontramos «{texto.trim()}» en esta provincia. Revise cómo está escrito.
						</li>
					) : (
						resultados.map((l, i) => (
							<li
								key={l.id}
								id={`${idLista}-${i}`}
								data-indice={i}
								role='option'
								tabIndex={-1}
								aria-selected={String(l.id) === String(value)}
								className={`${i === activa ? 'activa' : ''} ${String(l.id) === String(value) ? 'elegida' : ''}`}
								onMouseEnter={() => setActiva(i)}
								onMouseDown={(e) => e.preventDefault()} 
								onClick={() => elegir(l)}
							>
								<span>{l.nombre}</span>
								{repetidos.get(l.nombre) > 1 && l.departamento && (
									<small>Depto. {l.departamento}</small>
								)}
							</li>
						))
					)}
				</ul>
			)}
		</div>
	);
};
