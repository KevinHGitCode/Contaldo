import { Link } from '@inertiajs/react';
import Abonos from '@/components/Abonos';
import Copiar from '@/components/Copiar';
import { enlace, Muestra } from '@/components/Edades';
import Emisor from '@/components/Emisor';
import Imprimir from '@/components/Imprimir';
import Marco from '@/components/Marco';
import { Cifra, EnlaceExterno, Lista, Seccion, Tabla, Titulo } from '@/components/ui';
import { dias, documento, fecha, pesos } from '@/lib/formato';
import { EDADES, type Abono, type Cliente, type Edad, type Empresa, type Factura } from '@/lib/tipos';

type Props = {
    corte: string;
    empresa: Empresa;
    cliente: Pick<Cliente, 'id' | 'nombre' | 'documento' | 'telefono' | 'ciudad'>;
    total: number;
    vencido: number;
    edades: { edad: Edad; valor: number }[];
    facturas: (Factura & { abonos: Abono[] })[];
};

const Mora = ({ f }: { f: Factura }) => <span className={f.mora ? 'text-error' : ''}>{f.mora ? dias(f.mora) : 'Al día'}</span>;

export default function EstadoDeCuenta({ corte, empresa, cliente: c, total, vencido, edades, facturas }: Props) {
    const url = `/clientes/${c.id}/estado-de-cuenta`;

    return (
        <Marco titulo={`Estado de cuenta de ${c.nombre}`}>
            <Titulo
                volver={{ a: `/clientes/${c.id}`, texto: c.nombre }}
                detalle={<>{c.nombre} · <Copiar que="el documento">{documento(c.documento)}</Copiar> · corte al {fecha(corte)}</>}
                acciones={
                    <>
                        <EnlaceExterno estilo="secundario" icono="descargar" href={`${url}/excel`} target="_self">Excel</EnlaceExterno>
                        <Imprimir titulo={`Estado de cuenta de ${c.nombre}`} url={`${url}/pdf`} />
                    </>
                }
            >
                Estado de cuenta
            </Titulo>

            <section aria-label="Quién emite" className="mt-5 rounded-tarjeta border border-linea bg-superficie px-6 py-5"><Emisor empresa={empresa} /></section>

            <section aria-label="Resumen" className="mt-5 rounded-tarjeta border border-linea bg-superficie p-6 tabular-nums">
                <div className="flex flex-wrap gap-x-9 gap-y-4">
                    <Cifra titulo="Total que debe" valor={pesos(total)} />
                    <Cifra titulo="Vencido" valor={pesos(vencido)} alerta={vencido > 0} />
                </div>
                <dl className="mt-5 grid gap-x-4 border-t border-linea pt-4 max-md:divide-y max-md:divide-linea md:grid-cols-4">
                    {edades.map(({ edad, valor }) => (
                        <div key={edad} className="max-md:flex max-md:min-h-11 max-md:items-center max-md:justify-between">
                            <dt className="flex items-center gap-2 text-suave"><Muestra edad={edad} />{EDADES[edad].texto}</dt>
                            <dd className="font-medium md:mt-0.5 md:text-lg">{pesos(valor)}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            <Seccion titulo="Facturas con saldo" vacio={facturas.length ? undefined : 'No debe ninguna factura.'}>
                <Tabla
                    filas={facturas}
                    clave={(f) => f.id}
                    columnas={[
                        { titulo: 'Factura', celda: (f) => <Link href={`/facturas/${f.id}`} className={enlace}>{f.numero}</Link>, pie: 'Total' },
                        { titulo: 'Emitida', celda: (f) => fecha(f.emitida) },
                        { titulo: 'Vence', celda: (f) => fecha(f.vence) },
                        { titulo: 'Mora', celda: (f) => <Mora f={f} /> },
                        { titulo: 'Total', derecha: true, celda: (f) => pesos(f.total) },
                        { titulo: 'Abonado', derecha: true, celda: (f) => pesos(f.total - f.saldo) },
                        { titulo: 'Saldo', derecha: true, celda: (f) => <strong className="font-medium">{pesos(f.saldo)}</strong>, pie: pesos(total) },
                    ]}
                />
                <Lista>
                    {facturas.map((f) => (
                        <li key={f.id}>
                            <Link href={`/facturas/${f.id}`} className="flex items-center justify-between gap-3 py-3">
                                <span><span className="block font-medium">{f.numero}</span><span className="block text-sm text-suave">Vence {fecha(f.vence)}</span><span className="block text-sm"><Mora f={f} /></span></span>
                                <span className="text-right"><span className="block font-semibold">{pesos(f.saldo)}</span><span className="block text-sm text-suave">de {pesos(f.total)}</span></span>
                            </Link>
                        </li>
                    ))}
                </Lista>
            </Seccion>

            {facturas.some((f) => f.abonos.length) && <Abonos abonos={facturas.flatMap((f) => f.abonos)} />}
            <p className="mt-6 text-sm text-suave">Documento sin validez fiscal.</p>
        </Marco>
    );
}
