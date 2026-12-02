import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { useConexion } from '../hooks/useConexion';
import { olvidePasswordApi, restablecerPasswordApi } from '../services/api';
import { Campo, InputPassword, ariaCampo } from '../components/Campo';
import { CodigoOTP } from '../components/CodigoOTP';
import { Icon } from '../components/Icon';
import './Auth.css';
import './VerificarEmail.css';
import './OlvidePassword.css';
import { requisitosPassword } from '../utils/validaciones';

const LARGO = 6;
const VACIO = Array(LARGO).fill('');
const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const errorPassword = (p) => {
    if (!p) return 'Ingrese la contraseña nueva.';
    if (requisitosPassword(p).some((r) => !r.ok)) return 'La contraseña no cumple los requisitos.';
    return null;
};

export const OlvidePassword = () => {
    const mostrarToast = useToast();
    const enLinea = useConexion();
    const refCodigo = useRef(null);

    const [paso, setPaso] = useState('email');
    const [email, setEmail] = useState('');
    const [digitos, setDigitos] = useState(VACIO);
    const [password, setPassword] = useState('');
    const [confirmacion, setConfirmacion] = useState('');
    const [errores, setErrores] = useState({});
    const [errorGeneral, setErrorGeneral] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [reenviando, setReenviando] = useState(false);
    const [espera, setEspera] = useState(0);

    useEffect(() => {
        const anterior = document.title;
        document.title = 'Recuperar contraseña | ByteBooks';
        return () => {
            document.title = anterior;
        };
    }, []);

    useEffect(() => {
        if (espera <= 0) return;
        const t = setTimeout(() => setEspera((s) => s - 1), 1000);
        return () => clearTimeout(t);
    }, [espera]);

    const limpiarError = (campo) => {
        setErrores((e) => ({ ...e, [campo]: null }));
        setErrorGeneral('');
    };

    const pedirCodigo = async (e) => {
        e.preventDefault();
        const limpio = email.trim();
        if (!limpio) return setErrores({ email: 'Ingrese su email.' });
        if (!EMAIL_VALIDO.test(limpio)) return setErrores({ email: 'Ingrese un email válido.' });

        setEnviando(true);
        setErrorGeneral('');
        try {
            const res = await olvidePasswordApi(limpio);
            setEmail(limpio);
            setEspera(res?.espera ?? 60);
            setPaso('codigo');
        } catch (err) {
            if (err.errores?.email) setErrores({ email: err.errores.email[0] });
            else setErrorGeneral(err.message);
        } finally {
            setEnviando(false);
        }
    };

    const reenviar = async () => {
        setReenviando(true);
        setErrorGeneral('');
        try {
            const res = await olvidePasswordApi(email);
            setEspera(res?.espera ?? 60);
            setDigitos(VACIO);
            setErrores((e) => ({ ...e, codigo: null }));
            mostrarToast('Si el email está registrado, recibirá un código nuevo.');
            refCodigo.current?.enfocar();
        } catch (err) {
            setErrorGeneral(err.message);
        } finally {
            setReenviando(false);
        }
    };

    const restablecer = async (e) => {
        e.preventDefault();
        const codigo = digitos.join('');
        const nuevos = {
            codigo: codigo.length === LARGO ? null : 'Ingrese los 6 números del código.',
            password: errorPassword(password),
            password_confirmation: !confirmacion
                ? 'Repita la contraseña nueva.'
                : confirmacion !== password
                    ? 'Las contraseñas no coinciden.'
                    : null,
        };
        setErrores(nuevos);
        if (Object.values(nuevos).some(Boolean)) {
            if (nuevos.codigo) refCodigo.current?.enfocar(codigo.length);
            return;
        }

        setEnviando(true);
        setErrorGeneral('');
        try {
            await restablecerPasswordApi({ email, codigo, password, password_confirmation: confirmacion });
            setPaso('listo');
        } catch (err) {
            const e = err.errores ?? {};
            if (e.codigo || e.password || e.password_confirmation) {
                setErrores({
                    codigo: e.codigo?.[0] ?? null,
                    password: e.password?.[0] ?? null,
                    password_confirmation: e.password_confirmation?.[0] ?? null,
                });
                if (e.codigo) {
                    setDigitos(VACIO);
                    refCodigo.current?.enfocar();
                }
            } else {
                setErrorGeneral(err.message);
            }
        } finally {
            setEnviando(false);
        }
    };

    const usarOtroEmail = () => {
        setPaso('email');
        setDigitos(VACIO);
        setErrores({});
        setErrorGeneral('');
    };

    const mmss = `${Math.floor(espera / 60)}:${String(espera % 60).padStart(2, '0')}`;

    if (paso === 'listo') {
        return (
            <main className='auth-page'>
                <div className='auth-card auth-card-sm verificar-card'>
                    <div className='verificar-icono'>
                        <Icon name='checkCircle' size={34} />
                    </div>
                    <div className='auth-head'>
                        <h1>Contraseña actualizada</h1>
                        <p>Por seguridad, cerramos su sesión en todos los dispositivos. Ya puede ingresar con la contraseña nueva.</p>
                    </div>
                    <Link to='/login' replace className='btn btn-primary btn-block auth-submit'>
                        Iniciar sesión
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className='auth-page'>
            <div className='auth-card auth-card-sm verificar-card olvide-card'>
                <Link to='/login' className='auth-back'>
                    <Icon name='arrowLeft' size={18} /> Volver a iniciar sesión
                </Link>

                <div className='verificar-icono'>
                    <Icon name={paso === 'email' ? 'lock' : 'envelope'} size={32} />
                </div>

                {paso === 'email' ? (
                    <div className='auth-head'>
                        <h1>Recuperar contraseña</h1>
                        <p>Ingrese el email de su cuenta y le enviaremos un código de 6 números.</p>
                    </div>
                ) : (
                    <div className='auth-head'>
                        <h1>Revise su email</h1>
                        <p>
                            Enviamos un código de 6 números a <strong>{email}</strong>. Ingréselo y elija una contraseña nueva.
                        </p>
                        <p className='olvide-aclaracion'>Si ese email no tiene una cuenta en ByteBooks, no le va a llegar ningún código.</p>
                    </div>
                )}

                {errorGeneral && (
                    <div className='auth-alert' role='alert'>
                        <Icon name='alert' size={20} /> {errorGeneral}
                    </div>
                )}

                {paso === 'email' ? (
                    <form onSubmit={pedirCodigo} noValidate className='auth-form'>
                        <Campo id='email' label='Email' error={errores.email}>
                            <input
                                {...ariaCampo('email', errores.email)}
                                type='email'
                                autoComplete='email'
                                autoCapitalize='none'
                                spellCheck='false'
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    limpiarError('email');
                                }}
                                autoFocus
                            />
                        </Campo>
                        <button type='submit' className='btn btn-primary btn-block auth-submit' disabled={enviando || !enLinea}>
                            {!enLinea ? 'Sin conexión' : enviando ? 'Enviando…' : 'Enviar código'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={restablecer} noValidate className='auth-form'>
                        <CodigoOTP
                            ref={refCodigo}
                            digitos={digitos}
                            onChange={(nuevos) => {
                                setDigitos(nuevos);
                                limpiarError('codigo');
                            }}
                            error={errores.codigo}
                            disabled={enviando}
                            autoFocus
                        />
                        {errores.codigo && (
                            <p className='field-error verificar-error' role='alert'>
                                <Icon name='alert' size={15} /> {errores.codigo}
                            </p>
                        )}

                        <Campo id='password' label='Contraseña nueva' error={errores.password}>
                            <InputPassword
                                {...ariaCampo('password', errores.password)}
                                autoComplete='new-password'
                                maxLength={72}
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    limpiarError('password');
                                }}
                            />
                            <ul className='password-rules' aria-label='Requisitos de la contraseña'>
                                {requisitosPassword(password).map((r) => (
                                    <li key={r.texto} className={r.ok ? 'ok' : ''}>
                                        <Icon name={r.ok ? 'check' : 'minus'} size={14} strokeWidth={2.4} /> {r.texto}
                                    </li>
                                ))}
                            </ul>
                        </Campo>

                        <Campo id='password_confirmation' label='Repetir contraseña' error={errores.password_confirmation}>
                            <InputPassword
                                {...ariaCampo('password_confirmation', errores.password_confirmation)}
                                autoComplete='new-password'
                                value={confirmacion}
                                onChange={(e) => {
                                    setConfirmacion(e.target.value);
                                    limpiarError('password_confirmation');
                                }}
                            />
                        </Campo>

                        <button type='submit' className='btn btn-primary btn-block auth-submit' disabled={enviando || !enLinea}>
                            {!enLinea ? 'Sin conexión' : enviando ? 'Guardando…' : 'Cambiar contraseña'}
                        </button>

                        <div className='verificar-pie'>
                            <p>¿No le llegó el código? Revise la carpeta de spam o</p>
                            <button
                                type='button'
                                className='verificar-reenviar'
                                onClick={reenviar}
                                disabled={espera > 0 || reenviando || !enLinea}
                            >
                                {reenviando ? 'Enviando…' : espera > 0 ? `reenviar código (${mmss})` : 'reenviar código'}
                            </button>
                            <p className='verificar-otro'>
                                ¿Escribió mal el email?{' '}
                                <button type='button' className='verificar-reenviar' onClick={usarOtroEmail}>
                                    Usar otro email
                                </button>
                            </p>
                        </div>
                    </form>
                )}
            </div>
        </main>
    );
};
