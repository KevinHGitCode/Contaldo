import { usePage } from '@inertiajs/react';
import { useEffect, useState, type MouseEvent } from 'react';
import type { Compartido } from '@/lib/tipos';

const TACTIL = matchMedia('(pointer: coarse)');

/** En computador copia el número y avisa sobre el cursor. En celular abre la llamada, que confirma la persona;
 *  en la demo solo copia, porque un número inventado puede ser de alguien. */
export default function Telefono({ children: numero }: { children: string }) {
    const { demo } = usePage<Compartido>().props;
    const [aviso, setAviso] = useState<{ texto: string; x: number; y: number } | null>(null);

    useEffect(() => {
        if (!aviso) return;
        const reloj = setTimeout(() => setAviso(null), 1000);
        return () => clearTimeout(reloj);
    }, [aviso]);

    const copiar = async (e: MouseEvent<HTMLElement>) => {
        if (!demo && TACTIL.matches) return;
        e.preventDefault();
        const caja = e.currentTarget.getBoundingClientRect();
        // Con el teclado no hay cursor: sale sobre el número.
        const lugar = e.detail ? { x: e.clientX, y: e.clientY - 14 } : { x: caja.left + caja.width / 2, y: caja.top - 4 };
        const texto = await navigator.clipboard.writeText(numero).then(() => 'Copiado', () => 'No se pudo copiar');
        setAviso({ texto, ...lugar });
    };

    const clase = 'whitespace-nowrap underline decoration-campo underline-offset-4 hover:text-tinta hover:decoration-tinta';

    return (
        <>
            {demo
                ? <button type="button" onClick={copiar} className={clase}>{numero}</button>
                : <a href={`tel:${numero.replace(/\s/g, '')}`} onClick={copiar} className={clase}>{numero}</a>}
            <span role="status">
                {aviso && <span style={{ left: aviso.x, top: aviso.y }} className="aviso pointer-events-none fixed z-30 rounded-campo bg-boton px-2.5 py-1.5 text-[13px] leading-none font-medium whitespace-nowrap text-boton-texto shadow-lg">{aviso.texto}</span>}
            </span>
        </>
    );
}
