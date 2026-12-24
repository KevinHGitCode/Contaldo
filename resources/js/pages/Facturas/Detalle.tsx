import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Abonos from '@/components/Abonos';
import Anular from '@/components/Anular';
import Emisor from '@/components/Emisor';
import EstadoFactura from '@/components/EstadoFactura';
import Imprimir from '@/components/Imprimir';
import Marco from '@/components/Marco';
import Ventana from '@/components/Ventana';
import { Boton, Cifra, Enlace, Lista, Seccion, Tabla, Titulo } from '@/components/ui';
import { dias, fecha, numero, pesos } from '@/lib/formato';
import type { Abono, Compartido, Empresa, Factura } from '@/lib/tipos';

type Detalle = Factura & {
    cliente: { id: number; nombre: string };
    emite: string;
    emisor: Empresa;
    anulacion: { fecha: string; quien: string; motivo: string } | null;
    lineas: { id: number; descripcion: string; precio_unitario: number; cantidad: number }[];
    abonos: Abono[];
};

export default function Detalle({ factura: f }: { factura: Detalle }) {
    const { usuario } = usePage<Compartido>().props;
    const [anulando, setAnulando] = useState(false);
    const abonado = f.abonos.reduce((s, a) => s + (a.anulado ? 0 : a.valor), 0);

    return (
        <Marco titulo={f.numero}>
            <Titulo
                volver={{ a: '/facturas', texto: 'Facturas' }}
                detalle={<Link href={`/clientes/${f.cliente.id}`} className="underline decoration-campo underline-offset-4 hover:decoration-tinta">{f.cliente.nombre}</Link>}
                acciones={<>{usuario.admin && !f.anulacion && <Boton estilo="secundario" icono="anular" onClick={() => setAnulando(true)}>Anular factura</Boton>}<Imprimir estilo="secundario" titulo={`Factura ${f.numero}`} url={`/facturas/${f.id}/pdf`} />{f.saldo > 0 && <Enlace icono="abonar" href={`/facturas/${f.id}/abonos/crear`}>Registrar abono</Enlace>}</>}
            >
                {f.numero}
            </Titulo>
            <div className="mt-3"><EstadoFactura f={f} /></div>

            {f.anulacion && (
                <p className="mt-4 rounded-campo bg-linea px-4 py-3">
                    Anulada el {fecha(f.anulacion.fecha)} por {f.anulacion.quien}. Motivo: {f.anulacion.motivo}
                </p>
            )}

            <section aria-label="Quién emite" className="mt-5 rounded-tarjeta border border-linea bg-superficie px-6 py-5"><Emisor empresa={f.emisor} /></section>

            <section aria-label="Resumen" className="mt-5 flex flex-wrap gap-x-9 gap-y-4 rounded-tarjeta border border-linea bg-superficie p-6 tabular-nums">
                <Cifra titulo="Saldo" valor={pesos(f.saldo)} nota={f.mora ? `${dias(f.mora)} de mora` : undefined} alerta={f.mora > 0} />
                <Cifra titulo="Total" valor={pesos(f.total)} nota={abonado ? `Ha abonado ${pesos(abonado)}` : undefined} />
                <Cifra titulo="Emitida" valor={fecha(f.emitida)} nota={`Por ${f.emite}`} />
                <Cifra titulo={f.mora ? 'Venció' : 'Vence'} valor={fecha(f.vence)} />
            </section>

            <Seccion titulo="Productos">
                <Tabla
                    filas={f.lineas}
                    clave={(l) => l.id}
                    columnas={[
                        { titulo: 'Producto', celda: (l) => l.descripcion },
                        { titulo: 'Cantidad', derecha: true, celda: (l) => numero(l.cantidad) },
                        { titulo: 'Precio', derecha: true, celda: (l) => pesos(l.precio_unitario) },
                        { titulo: 'Subtotal', derecha: true, celda: (l) => <strong className="font-medium">{pesos(l.precio_unitario * l.cantidad)}</strong> },
                    ]}
                />
                <Lista>
                    {f.lineas.map((l) => (
                        <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                            <span><span className="block font-medium">{l.descripcion}</span><span className="block text-sm text-suave">{numero(l.cantidad)} × {pesos(l.precio_unitario)}</span></span>
                            <span className="font-semibold">{pesos(l.precio_unitario * l.cantidad)}</span>
                        </li>
                    ))}
                </Lista>
            </Seccion>

            <Abonos abonos={f.abonos} />
            <p className="mt-6 text-sm text-suave">Documento sin validez fiscal.</p>

            {anulando && (abonado > 0 ? (
                <Ventana titulo="Primero anula los abonos" onCerrar={() => setAnulando(false)}>
                    <p className="text-suave">{f.numero} tiene {pesos(abonado)} en abonos vigentes. Hay que anularlos antes, para que ese dinero no quede sin deuda.</p>
                </Ventana>
            ) : (
                <Anular que="factura" numero={f.numero} url={`/facturas/${f.id}/anular`} ejemplo="se facturó dos veces" cerrar={() => setAnulando(false)}>
                    {f.cliente.nombre} dejará de deber {pesos(f.saldo)} y recupera ese cupo. La factura sigue visible, marcada como anulada.
                </Anular>
            ))}
        </Marco>
    );
}
