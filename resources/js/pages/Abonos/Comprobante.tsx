import { Link, usePage } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import Anular from '@/components/Anular';
import Emisor from '@/components/Emisor';
import Marco from '@/components/Marco';
import { Boton, Titulo } from '@/components/ui';
import { fecha, pesos } from '@/lib/formato';
import { MEDIOS, type Abono, type Compartido, type Empresa, type Factura } from '@/lib/tipos';

type Props = {
    abono: Abono & { anulacion: { fecha: string; quien: string; motivo: string } | null };
    factura: Factura;
    emisor: Empresa;
    cliente: { id: number; nombre: string };
};

const enlace = 'underline decoration-campo underline-offset-4 hover:decoration-tinta';

export default function Comprobante({ abono: a, factura: f, emisor, cliente }: Props) {
    const { usuario } = usePage<Compartido>().props;
    const [anulando, setAnulando] = useState(false);
    const filas: [string, ReactNode][] = [
        ['Cliente', <Link href={`/clientes/${cliente.id}`} className={enlace}>{cliente.nombre}</Link>],
        ['Factura', <Link href={`/facturas/${f.id}`} className={enlace}>{f.numero}</Link>],
        ['Fecha del pago', fecha(a.fecha)],
        ['Medio', MEDIOS[a.medio]],
        ['Recibió', a.registro],
        ['La factura debe hoy', f.saldo ? pesos(f.saldo) : f.estado === 'anulada' ? 'Nada, está anulada' : 'Nada, está pagada'],
    ];

    return (
        <Marco titulo={a.numero}>
            <Titulo volver={{ a: `/facturas/${f.id}`, texto: f.numero }} detalle="Comprobante de abono" acciones={usuario.admin && !a.anulado && <Boton estilo="secundario" icono="anular" onClick={() => setAnulando(true)}>Anular abono</Boton>}>
                {a.numero}
            </Titulo>

            {a.anulacion && (
                <p className="mt-4 max-w-[520px] rounded-campo bg-linea px-4 py-3">
                    Anulado el {fecha(a.anulacion.fecha)} por {a.anulacion.quien}. Motivo: {a.anulacion.motivo}
                </p>
            )}

            <section aria-label="Comprobante" className="mt-5 max-w-[520px] rounded-tarjeta border border-linea bg-superficie p-6 tabular-nums">
                <div className="mb-5 border-b border-linea pb-5"><Emisor empresa={emisor} /></div>
                <p className="text-suave">{a.anulado ? 'Valor anulado' : 'Abono recibido'}</p>
                <p className={`text-4xl font-semibold tracking-tight ${a.anulado ? 'text-suave line-through' : ''}`}>{pesos(a.valor)}</p>
                <dl className="mt-5 divide-y divide-linea border-t border-linea">
                    {filas.map(([titulo, valor]) => (
                        <div key={titulo} className="flex justify-between gap-4 py-3">
                            <dt className="text-suave">{titulo}</dt>
                            <dd className="text-right font-medium">{valor}</dd>
                        </div>
                    ))}
                </dl>
                <p className="border-t border-linea pt-4 text-sm text-suave">Documento sin validez fiscal.</p>
            </section>

            {anulando && (
                <Anular que="abono" numero={a.numero} url={`/abonos/${a.id}/anular`} ejemplo="se escribió mal el valor" cerrar={() => setAnulando(false)}>
                    {f.numero} volverá a deber {pesos(f.saldo + a.valor)}. El abono sigue visible, marcado como anulado.
                </Anular>
            )}
        </Marco>
    );
}
