import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ImageCarousel } from './ImageCarousel';
import { Icon } from './Icon';
import { BotonDeseado } from './BotonDeseado';
import { formatearPrecio } from '../utils/libros';

const POCO_STOCK = 3;

const textoStock = (stock) => (stock === 1 ? 'Queda 1 disponible' : `Quedan ${stock} disponibles`);

const claseStock = (stock) => (stock === 1 ? 'card-stock-ultimo' : stock <= POCO_STOCK ? 'card-stock-poco' : '');

const formatearAutores = (texto = '') => {
	const lista = texto.split(',').map((a) => a.trim()).filter(Boolean);
	if (lista.length <= 1) return lista[0] ?? '';
	return `${lista.slice(0, -1).join(', ')} y ${lista.at(-1)}`;
};

export const ProductCard = ({ libro, enCarrito, onAgregar, prioridad  }) => {
	const [recienAgregado, setRecienAgregado] = useState(false);
	const navigate = useNavigate();
	const urlDetalle = `/libro/${libro.id}`;

	const disponible = libro.disponible !== false;
	const sinStock = disponible && libro.sin_stock === true;
	const sePuedeComprar = disponible && !sinStock;
	const stock = libro.stock != null && Number.isFinite(Number(libro.stock)) ? Number(libro.stock) : null;

	const irAlDetalle = (e) => {
		if (e.target.closest('button, a')) return;
		navigate(urlDetalle);
	};

	const agregar = () => {
		onAgregar(libro);
		setRecienAgregado(true);
		setTimeout(() => setRecienAgregado(false), 1200);
	};

	const categoria = [libro.categoria, libro.subcategoria].filter(Boolean).join(' · ');
	const autores = formatearAutores(libro.autor);
	const editorialAnio = [libro.editorial, libro.anio].filter(Boolean).join(' · ');

	return (
		<article className={`card ${disponible ? '' : 'card-no-disponible'} ${sinStock ? 'card-sin-stock' : ''}`}>
			<figure className='card-media card-media-link' onClick={irAlDetalle}>
				<ImageCarousel alt={libro.nombre} images={libro.imagenes} prioridad={prioridad} />
				{!disponible && <span className='card-tag card-tag-no-disponible'>No disponible</span>}
				{sinStock && <span className='sello-sin-stock'>Sin stock</span>}
				<BotonDeseado libro={libro} />
			</figure>

			<div className='card-body'>
				<h3 className='card-title' title={libro.nombre}>
					<Link to={urlDetalle} className='card-title-link'>
						{libro.nombre}
					</Link>
				</h3>
				{categoria && <p className='card-category'>{categoria}</p>}
				{autores && (
					<p className='card-author' title={autores}>
						{autores}
					</p>
				)}
				{editorialAnio && <p className='card-meta'>{editorialAnio}</p>}
				{libro.edicion && <p className='card-meta'>{libro.edicion}ª edición</p>}

				<div className='card-footer'>
					<span className='card-price'>{formatearPrecio(libro.precio)}</span>
					{sePuedeComprar && stock !== null && stock > 0 && (
						<p className={`card-stock ${claseStock(stock)}`}>
							<span className='card-stock-punto' aria-hidden='true' />
							{textoStock(stock)}
						</p>
					)}
					{sePuedeComprar ? (
						<button
							type='button'
							className={`btn btn-primary btn-add ${recienAgregado ? 'is-added' : ''}`}
							onClick={agregar}
						>
							<Icon name={recienAgregado ? 'check' : 'cart'} size={18} />
							{recienAgregado ? 'Agregado' : 'Agregar'}
						</button>
					) : (
						<button type='button' className='btn btn-primary btn-add' disabled>
							{sinStock ? 'Sin stock' : 'No disponible'}
						</button>
					)}
				</div>
				{sePuedeComprar && enCarrito > 0 && <p className='card-incart'>Ya tenés {enCarrito} en el carrito</p>}
				<Link to={urlDetalle} className='card-ver-detalle' aria-label={`Ver detalle de ${libro.nombre}`}>
					Ver detalle
				</Link>
			</div>
		</article>
	);
};

export const Skeleton = () => (
	<div className='card card-skeleton' aria-hidden='true'>
		<div className='sk sk-img' />
		<div className='card-body'>
			<div className='sk sk-line' />
			<div className='sk sk-line sk-short' />
			<div className='sk sk-line sk-btn' />
		</div>
	</div>
);

export const ProductList = ({ libros, cargando, error, onReintentar, carrito, onLimpiar }) => {
	if (cargando) {
		return (
			<div className='grid' aria-busy='true'>
				{Array.from({ length: 6 }, (_, i) => (
					<Skeleton key={i} />
				))}
			</div>
		);
	}

	if (error) {
		return (
			<div className='state'>
				<Icon name='book' size={48} strokeWidth={1.2} />
				<h3>Algo salió mal</h3>
				<p>{error}</p>
				<button type='button' className='btn btn-primary' onClick={onReintentar}>
					Reintentar
				</button>
			</div>
		);
	}

	if (libros.length === 0) {
		return (
			<div className='state'>
				<Icon name='search' size={48} strokeWidth={1.2} />
				<h3>No encontramos libros</h3>
				<p>Probá con otras palabras o quitá algunos filtros.</p>
				<button type='button' className='btn btn-ghost' onClick={onLimpiar}>
					Limpiar búsqueda y filtros
				</button>
			</div>
		);
	}

	return (
		<div className='grid'>
			{libros.map((libro, i) => (
				<ProductCard
					key={libro.id}
					libro={libro}
					prioridad={i < 4 ? (i === 0 ? 'alta' : 'inmediata') : null}
					enCarrito={carrito.items.find((item) => item.id === libro.id)?.quantity ?? 0}
					onAgregar={carrito.agregar}
				/>
			))}
		</div>
	);
};