import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';
import './GaleriaLibro.css';
import { srcSetCloudinary, urlCloudinary } from '../utils/imagenes';

const ZOOM = 2.5; 

const usaLupa = () =>
	typeof window !== 'undefined' &&
	window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 821px)').matches;

const siguiente = (i, total) => (i + 1) % total; 
const anterior = (i, total) => (i - 1 + total) % total; 


const Visor = ({ imagenes, nombre, inicial, onCerrar }) => {
	const [actual, setActual] = useState(inicial);
	const total = imagenes.length;
	const refCerrar = useRef(null);
	const toque = useRef(null);

	const ir = (i) => setActual(i);
	const ant = () => setActual((i) => anterior(i, total));
	const sig = () => setActual((i) => siguiente(i, total));

	useEffect(() => {
		const enfocadoAntes = document.activeElement;
		refCerrar.current?.focus();
		const overflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		const teclas = (e) => {
			if (e.key === 'Escape') onCerrar();
			else if (e.key === 'ArrowLeft') setActual((i) => anterior(i, total));
			else if (e.key === 'ArrowRight') setActual((i) => siguiente(i, total));
		};
		document.addEventListener('keydown', teclas);

		return () => {
			document.removeEventListener('keydown', teclas);
			document.body.style.overflow = overflow;
			enfocadoAntes?.focus?.();
		};
	}, [onCerrar, total]);

	const inicioToque = (e) => {
		toque.current = e.touches[0].clientX;
	};
	const finToque = (e) => {
		if (toque.current === null) return;
		const dx = e.changedTouches[0].clientX - toque.current;
		toque.current = null;
		if (Math.abs(dx) < 50 || total < 2) return;
		if (dx < 0) sig();
		else ant();
	};

	return createPortal(
		<div
			className='visor'
			role='dialog'
			aria-modal='true'
			aria-label={`Imágenes de ${nombre}`}
			data-ignorar-clic-afuera
			onClick={(e) => e.target === e.currentTarget && onCerrar()}
			onTouchStart={inicioToque}
			onTouchEnd={finToque}
		>
			<button ref={refCerrar} type='button' className='visor-cerrar' onClick={onCerrar} aria-label='Cerrar'>
				<Icon name='close' size={26} />
			</button>

			{total > 1 && (
				<p className='visor-contador' aria-live='polite'>
					{actual + 1} / {total}
				</p>
			)}

			<img
				key={imagenes[actual]}
				src={urlCloudinary(imagenes[actual], 1400)}
				alt={`${nombre}, imagen ${actual + 1} de ${total}`}
				className='visor-imagen'
				onClick={(e) => e.stopPropagation()}
			/>

			{total > 1 && (
				<>
					<button type='button' className='visor-flecha visor-anterior' onClick={ant} aria-label='Imagen anterior'>
						<Icon name='arrowLeft' size={26} />
					</button>
					<button type='button' className='visor-flecha visor-siguiente' onClick={sig} aria-label='Imagen siguiente'>
						<Icon name='arrowLeft' size={26} className='girar' />
					</button>

					<div className='visor-miniaturas'>
						{imagenes.map((url, i) => (
							<button
								key={url}
								type='button'
								className={`visor-miniatura ${i === actual ? 'activa' : ''}`}
								onClick={() => ir(i)}
								aria-label={`Ver imagen ${i + 1}`}
								aria-current={i === actual ? 'true' : undefined}
								
							>
								<img src={urlCloudinary(url, 160)} alt='' />
							</button>
						))}
					</div>
				</>
			)}
		</div>,
		document.body,
	);
};


export const GaleriaLibro = ({ imagenes, nombre, children }) => {
	const [actual, setActual] = useState(0);
	const [visorAbierto, setVisorAbierto] = useState(false);
	const [lupa, setLupa] = useState(null); 
	const refImagen = useRef(null);
	const total = imagenes.length;

	const claveImagenes = imagenes.join('|');
	useEffect(() => setActual(0), [claveImagenes]);

	useEffect(() => {
		if (!usaLupa() || !imagenes[actual]) return;
		const img = new Image();
		img.src = urlCloudinary(imagenes[actual], 1400);
	}, [imagenes, actual]);

	const cerrarVisor = useCallback(() => setVisorAbierto(false), []);

	const moverLupa = (e) => {
		if (!usaLupa()) return;
		const img = refImagen.current;
		const contenedor = img?.closest('.detalle-principal');
		if (!img || !contenedor) return;

		const r = img.getBoundingClientRect();
		const c = contenedor.getBoundingClientRect();

		const izquierda = r.right - c.left + 40;
		const panelAncho = Math.min(c.right - 28 - (r.right + 40), r.width * ZOOM);
		const panelAlto = r.height;
		if (panelAncho < 150) return;

		const lenteAncho = panelAncho / ZOOM;
		const lenteAlto = panelAlto / ZOOM;
		const x = Math.min(Math.max(e.clientX - r.left - lenteAncho / 2, 0), r.width - lenteAncho);
		const y = Math.min(Math.max(e.clientY - r.top - lenteAlto / 2, 0), r.height - lenteAlto);

		setLupa({
			lente: { left: x, top: y, width: lenteAncho, height: lenteAlto },
			panel: {
				left: izquierda,
				top: r.top - c.top,
				width: panelAncho,
				height: panelAlto,
				backgroundImage: `url("${urlCloudinary(imagenes[actual], 1400)}")`,
				backgroundSize: `${r.width * ZOOM}px ${r.height * ZOOM}px`,
				backgroundPosition: `${-x * ZOOM}px ${-y * ZOOM}px`,
			},
		});
	};

	return (
		<div className='detalle-galeria'>
			<div className='detalle-imagen'>
				{total > 0 ? (
					<button
						type='button'
						className='detalle-imagen-boton'
						onClick={() => {
							setLupa(null);
							setVisorAbierto(true);
						}}
						onMouseMove={moverLupa}
						onMouseLeave={() => setLupa(null)}
						aria-label='Ver imagen en pantalla completa'
					>
						<img
							ref={refImagen}
							src={urlCloudinary(imagenes[actual], 720)}
							srcSet={srcSetCloudinary(imagenes[actual], [360, 480, 720, 960])}
							sizes='(max-width: 820px) 360px, 420px'
							alt={`${nombre}, imagen ${actual + 1} de ${total}`}
						/>
						{lupa && <span className='lupa-lente' style={lupa.lente} aria-hidden='true' />}
					</button>
				) : (
					<span className='detalle-sin-imagen'>
						<Icon name='book' size={56} strokeWidth={1.2} />
					</span>
				)}
				{children}
			</div>

			{total > 1 && (
				<div className='detalle-miniaturas'>
					{imagenes.map((url, i) => (
						<button
							key={url}
							type='button'
							className={`detalle-miniatura ${i === actual ? 'activa' : ''}`}
							onClick={() => setActual(i)}
							onMouseEnter={() => setActual(i)}
							aria-label={`Ver imagen ${i + 1}`}
							aria-current={i === actual ? 'true' : undefined}
						>
							<img src={urlCloudinary(url, 160)} alt='' loading='lazy' />
						</button>
					))}
				</div>
			)}

			{lupa && <div className='lupa-panel' style={lupa.panel} aria-hidden='true' />}

			{visorAbierto && (
				<Visor
					imagenes={imagenes}
					nombre={nombre}
					inicial={actual}
					onCerrar={cerrarVisor}
				/>
			)}
		</div>
	);
};