import { Etiqueta } from '@/components/ui';
import { dias } from '@/lib/formato';
import type { Cliente } from '@/lib/tipos';

export default function EstadoCliente({ cliente: c }: { cliente: Cliente }) {
    const sobrecupo = c.saldo > c.cupo;
    return (
        <span className="inline-flex flex-wrap gap-1.5">
            {!c.activo && <Etiqueta tono="neutro">Inactivo</Etiqueta>}
            {c.mora > 0 && <Etiqueta tono="error">{dias(c.mora)} de mora</Etiqueta>}
            {sobrecupo && <Etiqueta tono="alerta">Sobrecupo</Etiqueta>}
            {c.activo && c.mora === 0 && !sobrecupo && <Etiqueta tono="bien">Al día</Etiqueta>}
        </span>
    );
}
