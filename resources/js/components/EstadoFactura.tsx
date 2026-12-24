import { Etiqueta, type Tono } from '@/components/ui';
import { dias } from '@/lib/formato';
import type { Factura } from '@/lib/tipos';

const ESTADO: Record<Factura['estado'], [string, Tono]> = {
    pendiente: ['Pendiente', 'neutro'],
    parcial: ['Parcial', 'alerta'],
    pagada: ['Pagada', 'bien'],
    anulada: ['Anulada', 'neutro'],
};

export default function EstadoFactura({ f }: { f: Pick<Factura, 'estado' | 'mora'> }) {
    const [texto, tono] = ESTADO[f.estado];
    return (
        <span className="inline-flex flex-wrap gap-1.5">
            {(f.mora === 0 || f.estado === 'parcial') && <Etiqueta tono={tono}>{texto}</Etiqueta>}
            {f.mora > 0 && <Etiqueta tono="error">Vencida, {dias(f.mora)}</Etiqueta>}
        </span>
    );
}
