import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Icono } from '@/components/ui';

/** Ventana modal. Se abre al montarse; Escape la cierra. */
export default function Ventana({ titulo, ancha = false, onCerrar, children }: { titulo: string; ancha?: boolean; onCerrar: () => void; children: ReactNode }) {
    const ref = useRef<HTMLDialogElement>(null);
    const id = useId();
    useEffect(() => {
        ref.current?.showModal();
        ref.current?.querySelector<HTMLElement>('input, textarea, [data-foco]')?.focus(); // si no, el foco cae en la equis
    }, []);

    return (
        <dialog ref={ref} onClose={onCerrar} aria-labelledby={id} className={`m-auto ${ancha ? 'w-[min(860px,calc(100%-32px))]' : 'w-[min(480px,calc(100%-32px))]'} rounded-tarjeta bg-superficie p-6 text-tinta backdrop:bg-[rgb(8_11_18/.55)] backdrop:backdrop-blur-[6px]`}>
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 id={id} className="text-lg font-semibold tracking-tight">{titulo}</h2>
                <button type="button" aria-label="Cerrar" onClick={() => ref.current?.close()} className="-mr-2.5 grid size-11 flex-none place-items-center rounded-full"><Icono de="cerrar" /></button>
            </div>
            {children}
        </dialog>
    );
}
