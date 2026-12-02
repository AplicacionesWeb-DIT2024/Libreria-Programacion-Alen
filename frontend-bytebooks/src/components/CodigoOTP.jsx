import { forwardRef, useImperativeHandle, useRef } from 'react';

export const CodigoOTP = forwardRef(({ digitos, onChange, onCompleto, error, disabled, autoFocus }, ref) => {
    const refs = useRef([]);
    const largo = digitos.length;

    useImperativeHandle(ref, () => ({
        enfocar: (i = 0) => refs.current[i]?.focus(),
    }));

    const escribir = (i, valor) => {
        const numero = valor.replace(/\D/g, '').slice(-1);
        const nuevos = [...digitos];
        nuevos[i] = numero;
        onChange(nuevos);
        if (numero && i < largo - 1) refs.current[i + 1]?.focus();
        if (nuevos.every(Boolean)) onCompleto?.(nuevos.join(''));
    };

    const tecla = (i, e) => {
        if (e.key === 'Backspace' && !digitos[i] && i > 0) refs.current[i - 1]?.focus();
        if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus();
        if (e.key === 'ArrowRight' && i < largo - 1) refs.current[i + 1]?.focus();
    };

    const pegar = (e) => {
        const numeros = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, largo);
        if (!numeros) return;
        e.preventDefault();
        const nuevos = digitos.map((_, i) => numeros[i] ?? '');
        onChange(nuevos);
        refs.current[Math.min(numeros.length, largo - 1)]?.focus();
        if (numeros.length === largo) onCompleto?.(numeros);
    };

    return (
        <div className='codigo' role='group' aria-label='Código de verificación' onPaste={pegar}>
            {digitos.map((d, i) => (
                <input
                    key={i}
                    ref={(el) => (refs.current[i] = el)}
                    value={d}
                    onChange={(e) => escribir(i, e.target.value)}
                    onKeyDown={(e) => tecla(i, e)}
                    onFocus={(e) => e.target.select()}
                    inputMode='numeric'
                    autoComplete={i === 0 ? 'one-time-code' : 'off'}
                    maxLength={1}
                    autoFocus={autoFocus && i === 0}
                    aria-label={`Número ${i + 1} de ${largo}`}
                    aria-invalid={Boolean(error)}
                    disabled={disabled}
                    className={error ? 'codigo-error' : ''}
                />
            ))}
        </div>
    );
});

CodigoOTP.displayName = 'CodigoOTP';
