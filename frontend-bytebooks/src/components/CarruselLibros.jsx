import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import { formatearPrecio } from '../utils/libros';
import './CarruselLibros.css';
import { srcSetCloudinary, urlCloudinary } from '../utils/imagenes';

const TarjetaMini = ({ libro, estado }) => {
	const sinStock = libro.sin_stock === true || Number(libro.stock ?? 0) <= 0;
	return (
		<Link to={`/libro/${libro.id}`} state={estado} className={`mini ${sinStock ? 'mini-sin-stock' : ''}`}>
			<span className='mini-tapa'>
				{libro.imagenes?.[0] ? (
					<img
						src={urlCloudinary(libro.imagenes[0], 270)}
						srcSet={srcSetCloudinary(libro.imagenes[0], [180, 270, 360])}
						sizes='(max-width: 560px) 32vw, 152px'
						alt=''
						loading='lazy'
					/>
				) : (
					<Icon name='book' size={36} strokeWidth={1.2} />
				)}
				{sinStock && <span className='mini-sello'>Sin stock</span>}
			</span>
			<span className='mini-titulo'>{libro.nombre}</span>
			{libro.autor && <span className='mini-autor'>{libro.autor}</span>}
			<span className='mini-precio'>{formatearPrecio(libro.precio)}</span>
		</Link>
	);
};


export const CarruselLibros = ({ titulo, libros, pasos = 1, directo = false, origen}) => {
	const estado = { pasos: pasos + 1, directo, origen };
	const pista = useRef(null);
	const idTitulo = useId();
	const [puntas, setPuntas] = useState({ inicio: true, fin: true });

	const revisar = () => {
		const el = pista.current;
		if (!el) return;
		setPuntas({
			inicio: el.scrollLeft <= 4,
			fin: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
		});
	};

	useEffect(() => {
		revisar();
		const el = pista.current;
		const observador = new ResizeObserver(revisar);
		if (el) observador.observe(el);
		return () => observador.disconnect();
	}, [libros]);

	const mover = (sentido) => {
		const el = pista.current;
		el?.scrollBy({ left: sentido * el.clientWidth * 0.9, behavior: 'smooth' });
	};

	if (!libros?.length) return null;

	return (
		<section className='carrusel-libros' aria-labelledby={idTitulo}>
			<h2 id={idTitulo}>{titulo}</h2>

			<div className='carrusel-libros-marco'>
				{!puntas.inicio && (
					<button type='button' className='carrusel-flecha carrusel-flecha-izq' onClick={() => mover(-1)} aria-label='Ver anteriores'>
						<Icon name='arrowLeft' size={20} />
					</button>
				)}

				<ul className='carrusel-libros-pista' ref={pista} onScroll={revisar}>
					{libros.map((libro) => (
						<li key={libro.id}>
							<TarjetaMini libro={libro} estado={estado} />
						</li>
					))}
				</ul>

				{!puntas.fin && (
					<button type='button' className='carrusel-flecha carrusel-flecha-der' onClick={() => mover(1)} aria-label='Ver siguientes'>
						<Icon name='arrowLeft' size={20} className='girar' />
					</button>
				)}
			</div>
		</section>
	);
};