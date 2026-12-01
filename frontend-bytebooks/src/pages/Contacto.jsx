import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { useConexion } from '../hooks/useConexion';
import { TIENDA, URL_COMO_LLEGAR, URL_MAPA, URL_WHATSAPP } from '../config/tienda';
import './Contacto.css';

const Dato = ({ icono, titulo, children }) => (
    <li className='contacto-dato'>
        <span className='contacto-dato-icono'>
            <Icon name={icono} size={20} />
        </span>
        <div>
            <h2>{titulo}</h2>
            {children}
        </div>
    </li>
);

export const Contacto = () => {
    const enLinea = useConexion();
    const { direccion, email, telefono, horarios } = TIENDA;

    useEffect(() => {
        const anterior = document.title;
        document.title = 'Contacto | ByteBooks';
        return () => {
            document.title = anterior;
        };
    }, []);

    return (
        <main className='contacto-page'>
            <Link to='/' className='volver-link'>
                <Icon name='arrowLeft' size={18} /> Volver a la tienda
            </Link>

            <div className='contacto-grid'>
                <section className='contacto-info'>
                    <h1>Contacto</h1>
                    <p className='contacto-intro'>¿Tiene una consulta sobre un libro o un pedido? Estamos para ayudarlo.</p>

                    <ul className='contacto-datos'>
                        <Dato icono='mapPin' titulo='Dirección'>
                            <p>
                                <strong>{direccion.calle}</strong>
                            </p>
                            <p>{direccion.ciudad}</p>
                            <p className='contacto-ayuda'>{direccion.referencia}</p>
                        </Dato>

                        <Dato icono='envelope' titulo='Email'>
                            <a href={`mailto:${email}`}>
                                <strong>{email}</strong>
                            </a>
                            <p className='contacto-ayuda'>Respondemos dentro de las 24 h hábiles.</p>
                        </Dato>

                        <Dato icono='phone' titulo='Teléfono'>
                            <a href={`tel:${telefono.enlace}`}>
                                <strong>{telefono.visible}</strong>
                            </a>
                            <p className='contacto-ayuda'>Llamadas y WhatsApp.</p>
                        </Dato>

                        <Dato icono='clock' titulo='Horario de atención'>
                            <dl className='contacto-horarios'>
                                {horarios.map(([dias, horas]) => (
                                    <div key={dias}>
                                        <dt>{dias}</dt>
                                        <dd>{horas}</dd>
                                    </div>
                                ))}
                            </dl>
                        </Dato>
                    </ul>

                    <div className='contacto-acciones'>
                        <a href={URL_WHATSAPP} target='_blank' rel='noopener noreferrer' className='btn btn-primary'>
                            <Icon name='chat' size={18} /> WhatsApp
                        </a>
                        <a href={URL_COMO_LLEGAR} target='_blank' rel='noopener noreferrer' className='btn btn-ghost'>
                            <Icon name='externalLink' size={18} /> Cómo llegar
                        </a>
                    </div>
                </section>

                <section className='contacto-mapa' aria-label='Mapa de la ubicación'>
                    {enLinea ? (
                        <iframe
                            src={URL_MAPA}
                            title={`Mapa: ${direccion.calle}, ${direccion.ciudad}`}
                            loading='lazy'
                            referrerPolicy='no-referrer-when-downgrade'
                            allowFullScreen
                        />
                    ) : (
                        <div className='contacto-mapa-offline'>
                            <Icon name='wifiOff' size={32} strokeWidth={1.4} />
                            <p>El mapa necesita conexión.</p>
                            <span>
                                {direccion.calle}, {direccion.ciudad}
                            </span>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
};
