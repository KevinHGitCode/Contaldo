import { Link } from '@inertiajs/react';
import { Etiqueta, Lista, Seccion, Tabla, type Columna } from '@/components/ui';
import { fecha, pesos } from '@/lib/formato';
import { MEDIOS, type Abono } from '@/lib/tipos';

const Valor = ({ a }: { a: Abono }) => (a.anulado ? <s className="text-suave">{pesos(a.valor)}</s> : <strong className="font-medium">{pesos(a.valor)}</strong>);
const Anulado = ({ a }: { a: Abono }) => a.anulado && <Etiqueta tono="neutro">Anulado</Etiqueta>;

/** Abonos de un cliente (con su factura) o de una sola factura. */
export default function Abonos({ abonos }: { abonos: Abono[] }) {
    const columnas: (Columna<Abono> | false)[] = [
        { titulo: 'Comprobante', celda: (a) => <><Link href={`/abonos/${a.id}`} className="underline decoration-campo underline-offset-4 hover:decoration-tinta">{a.numero}</Link> <Anulado a={a} /></> },
        { titulo: 'Fecha', celda: (a) => fecha(a.fecha) },
        abonos.some((a) => a.factura) && { titulo: 'Factura', celda: (a) => a.factura },
        { titulo: 'Medio', celda: (a) => MEDIOS[a.medio] },
        { titulo: 'Registró', celda: (a) => a.registro },
        { titulo: 'Valor', derecha: true, celda: (a) => <Valor a={a} /> },
    ];

    return (
        <Seccion titulo="Abonos" vacio={abonos.length ? undefined : 'Todavía no hay abonos.'}>
            <Tabla filas={abonos} clave={(a) => a.numero} columnas={columnas.filter((c) => c !== false)} />
            <Lista>
                {abonos.map((a) => (
                    <li key={a.numero}><Link href={`/abonos/${a.id}`} className="flex items-center justify-between gap-3 py-3">
                        <span><span className="block font-medium">{a.numero} <Anulado a={a} /></span><span className="block text-sm text-suave">{fecha(a.fecha)}{a.factura && `, a ${a.factura}`}</span></span>
                        <Valor a={a} />
                    </Link></li>
                ))}
            </Lista>
        </Seccion>
    );
}
