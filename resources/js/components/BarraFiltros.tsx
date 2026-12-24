import { useEffect, useRef } from 'react';
import { Icono } from '@/components/ui';

/** Ignora tildes y mayúsculas: "dona" encuentra "Doña". */
export const simple = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

type Props = {
    opciones: string[];
    filtro: string;
    onFiltro: (f: string) => void;
    busca: string;
    onBusca: (t: string) => void;
    placeholder: string;
};

export default function BarraFiltros({ opciones, filtro, onFiltro, busca, onBusca, placeholder }: Props) {
    // Listo para escribir al entrar. En celular no, porque abriría el teclado encima de la lista.
    const buscador = useRef<HTMLInputElement>(null);
    useEffect(() => {
        if (matchMedia('(pointer: fine)').matches) buscador.current?.focus({ preventScroll: true });
    }, []);

    return (
        <div className="mt-6 mb-4 flex flex-wrap justify-between gap-3.5">
            <div role="group" aria-label="Filtrar" className="flex flex-wrap gap-2">
                {opciones.map((f) => (
                    <button key={f} type="button" aria-pressed={f === filtro} onClick={() => onFiltro(f)} className={`h-11 rounded-campo border px-3.5 md:h-10 font-medium ${f === filtro ? 'border-boton bg-boton text-boton-texto' : 'border-linea text-suave hover:text-tinta'}`}>{f}</button>
                ))}
            </div>
            <div className="relative w-full md:w-[300px]">
                <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-suave"><Icono de="buscar" size={18} /></span>
                <input ref={buscador} type="search" aria-label={placeholder} placeholder={placeholder} value={busca} onChange={(e) => onBusca(e.target.value)} className="h-11 w-full rounded-campo border border-campo bg-superficie pr-3.5 pl-10 md:h-10" />
            </div>
        </div>
    );
}
