import { useId, useState, type ReactNode } from 'react';
import { simple } from '@/components/BarraFiltros';
import { CONTROL, Envoltura } from '@/components/ui';

type Props<T> = {
    etiqueta: string;
    placeholder: string;
    opciones: T[];
    texto: (o: T) => string;
    detalle: (o: T) => ReactNode;
    onElegir: (o: T) => void;
    error?: string;
    autoFocus?: boolean;
};

/** Escribe, baja con las flechas y elige con Enter. Queda vacío para buscar el siguiente. */
export default function Buscador<T extends { id: number; nombre: string }>({ etiqueta, placeholder, opciones, texto, detalle, onElegir, error, autoFocus }: Props<T>) {
    const id = useId();
    const [busca, setBusca] = useState('');
    const [abierto, setAbierto] = useState(false);
    const [marcado, setMarcado] = useState(0);

    const visibles = opciones.filter((o) => simple(texto(o)).includes(simple(busca.trim()))).slice(0, 8);
    const elegir = (o: T) => {
        onElegir(o);
        setBusca('');
        setMarcado(0);
        setAbierto(false);
    };

    return (
        <div className="relative">
            <Envoltura id={id} etiqueta={etiqueta} icono="buscar" error={error}>
                <input
                    id={id}
                    type="text"
                    role="combobox"
                    autoComplete="off"
                    autoFocus={autoFocus}
                    placeholder={placeholder}
                    value={busca}
                    aria-expanded={abierto}
                    aria-controls={`${id}-lista`}
                    aria-activedescendant={abierto && visibles[marcado] ? `${id}-${visibles[marcado].id}` : undefined}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-nota` : undefined}
                    className={`${CONTROL} h-[52px] ${error ? 'border-error' : 'border-campo'}`}
                    onClick={() => setAbierto(true)}
                    onBlur={() => setAbierto(false)}
                    onChange={(e) => {
                        setBusca(e.target.value);
                        setMarcado(0);
                        setAbierto(true);
                    }}
                    onKeyDown={(e) => {
                        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                            e.preventDefault();
                            if (abierto) setMarcado((m) => Math.max(0, Math.min(visibles.length - 1, m + (e.key === 'ArrowDown' ? 1 : -1))));
                            setAbierto(true);
                        } else if (e.key === 'Enter') {
                            e.preventDefault(); // Enter elige; nunca emite la factura por accidente.
                            if (abierto && visibles[marcado]) elegir(visibles[marcado]);
                        } else if (e.key === 'Escape') setAbierto(false);
                    }}
                />
            </Envoltura>
            {abierto && (
                <ul id={`${id}-lista`} role="listbox" aria-label={etiqueta} className="absolute inset-x-0 z-10 mt-1 max-h-80 overflow-auto rounded-campo border border-campo bg-superficie p-1 shadow-lg">
                    {visibles.length === 0 && <li className="px-3 py-2.5 text-suave">Nada coincide.</li>}
                    {visibles.map((o, i) => (
                        <li
                            key={o.id}
                            id={`${id}-${o.id}`}
                            role="option"
                            aria-selected={i === marcado}
                            className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-1.5 ${i === marcado ? 'bg-linea' : ''}`}
                            onMouseEnter={() => setMarcado(i)}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => elegir(o)}
                        >
                            <span className="font-medium">{o.nombre}</span>
                            <span className="flex-none text-sm text-suave tabular-nums">{detalle(o)}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
