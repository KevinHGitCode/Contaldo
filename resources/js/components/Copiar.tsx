import { useEffect, useState } from 'react';

/** Dato que se copia al tocarlo. La respuesta aparece en el mismo lugar, sin mover lo de al lado. */
export default function Copiar({ que, children }: { que: string; children: string }) {
    const [estado, setEstado] = useState('');

    useEffect(() => {
        if (!estado) return;
        const reloj = setTimeout(() => setEstado(''), 1500);
        return () => clearTimeout(reloj);
    }, [estado]);

    const copiar = async () => {
        try {
            await navigator.clipboard.writeText(children);
            setEstado('Copiado');
        } catch {
            setEstado('No se copió');
        }
    };

    return (
        <button type="button" title={`Copiar ${que}`} aria-label={`Copiar ${que} ${children}`} onClick={copiar} className="relative whitespace-nowrap underline decoration-campo underline-offset-4 hover:text-tinta hover:decoration-tinta">
            <span className={estado && 'invisible'}>{children}</span>
            <span role="status" className="absolute inset-0 grid place-items-center text-tinta no-underline">{estado}</span>
        </button>
    );
}
