import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Icon } from './Icon';

export const BuscadorHeader = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const [params, setParams] = useSearchParams();
	const refInput = useRef(null);

	const enTienda = location.pathname === '/';
	const qUrl = enTienda ? params.get('q') ?? '' : '';
	const [texto, setTexto] = useState(qUrl);

	useEffect(() => setTexto(qUrl), [qUrl]);

	const actualizarUrl = (valor) =>
		setParams(
			(actuales) => {
				const nuevos = new URLSearchParams(actuales);
				if (valor) nuevos.set('q', valor);
				else nuevos.delete('q');
				return nuevos;
			},
			{ replace: true }, 
		);

	const cambiar = (e) => {
		const valor = e.target.value;
		setTexto(valor);
		if (enTienda) actualizarUrl(valor);
	};

	const buscar = (e) => {
		e.preventDefault();
		const valor = texto.trim();
		refInput.current?.blur(); 

		if (enTienda) {
			document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
			return;
		}
		navigate({ pathname: '/', search: valor ? `?q=${encodeURIComponent(valor)}` : '' }, { state: { alCatalogo: true } });
	};

	const borrar = () => {
		setTexto('');
		if (enTienda) actualizarUrl('');
		refInput.current?.focus();
	};

	return (
		<form className='header-buscar' role='search' onSubmit={buscar}>
			<Icon name='search' size={18} className='header-buscar-icono' />
			<input
				ref={refInput}
				type='search'
				value={texto}
				onChange={cambiar}
				placeholder='Buscar libros, autores, editoriales, años y ediciones…'
				aria-label='Buscar libros'
				enterKeyHint='search'
			/>
			{texto && (
				<button type='button' className='header-buscar-borrar' onClick={borrar} aria-label='Borrar búsqueda'>
					<Icon name='close' size={16} />
				</button>
			)}
		</form>
	);
};