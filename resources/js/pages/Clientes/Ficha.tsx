import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Abonos from '@/components/Abonos';
import Copiar from '@/components/Copiar';
import EstadoCliente from '@/components/EstadoCliente';
import EstadoFactura from '@/components/EstadoFactura';
import Marco from '@/components/Marco';
import Recordatorio from '@/components/Recordatorio';
import { Boton, Cifra, Enlace, Lista, Seccion, Tabla, Titulo } from '@/components/ui';
import { dias, documento, fecha, pesos } from '@/lib/formato';
import type { Abono, Cliente, Compartido, Factura } from '@/lib/tipos';

type Props = { cliente: Cliente; recordatorio: { mensaje: string; enlace: string | null } | null; facturas: Factura[]; abonos: Abono[] };

export default function Ficha({ cliente: c, recordatorio, facturas, abonos }: Props) {
    const [recordando, setRecordando] = useState(false);
    const { usuario } = usePage<Compartido>().props;
    const conSaldo = facturas.filter((f) => f.saldo > 0).length;
    const uso = c.cupo > 0 ? Math.round((c.saldo / c.cupo) * 100) : 0;
    const color = uso >= 100 ? 'bg-[#dc3f4d]' : uso >= 80 ? 'bg-[#e9a92f]' : 'bg-[#3d9fe0]';

    return (
        <Marco titulo={c.nombre}>
            <Titulo
                volver={{ a: '/clientes', texto: 'Clientes' }}
                detalle={<><Copiar que="el documento">{documento(c.documento)}</Copiar>{c.ciudad && ` · ${c.ciudad}`}{c.telefono && <> · <Copiar que="el teléfono">{c.telefono}</Copiar></>}{` · plazo de ${dias(c.plazo_dias)}`}</>}
                acciones={
                    <>
                        {usuario.admin && <Enlace estilo="secundario" icono="editar" href={`/clientes/${c.id}/editar`}>Editar</Enlace>}
                        <Enlace estilo="secundario" icono="documento" href={`/clientes/${c.id}/estado-de-cuenta`}>Estado de cuenta</Enlace>
                        {recordatorio && <Boton estilo={usuario.admin ? 'secundario' : 'primario'} icono="mensaje" onClick={() => setRecordando(true)}>Recordar por WhatsApp</Boton>}
                        {usuario.admin && c.activo && <Enlace icono="facturas" href={`/facturas/crear?cliente=${c.id}`}>Facturar</Enlace>}
                    </>
                }
            >
                {c.nombre}
            </Titulo>
            <div className="mt-3"><EstadoCliente cliente={c} /></div>

            <section aria-label="Resumen" className="mt-5 rounded-tarjeta border border-linea bg-superficie p-6 tabular-nums">
                <div className="flex flex-wrap gap-x-9 gap-y-4">
                    <Cifra titulo="Saldo" valor={pesos(c.saldo)} nota={conSaldo ? `${conSaldo} ${conSaldo === 1 ? 'factura' : 'facturas'}` : 'No debe nada'} />
                    <Cifra titulo="Vencido" valor={pesos(c.vencido)} nota={c.mora ? `La más antigua, ${dias(c.mora)}` : 'Nada vencido'} alerta={c.vencido > 0} />
                    <Cifra titulo="Cupo" valor={pesos(c.cupo)} />
                    <Cifra titulo="Disponible" valor={pesos(c.disponible)} nota={c.saldo > c.cupo ? `Pasado por ${pesos(c.saldo - c.cupo)}` : undefined} />
                </div>
                {c.cupo > 0 && (
                    <div className="mt-5 border-t border-linea pt-4">
                        <p className="flex justify-between gap-3"><span className="text-suave">Cupo usado</span><strong className="font-medium">{uso} %</strong></p>
                        <div aria-hidden className="mt-2 h-2.5 overflow-hidden rounded-[3px] bg-linea">
                            <div className={`h-full ${color}`} style={{ width: `${Math.min(uso, 100)}%` }} />
                        </div>
                    </div>
                )}
            </section>

            <Seccion titulo="Facturas" vacio={facturas.length ? undefined : 'Todavía no tiene facturas.'}>
                <Tabla
                    filas={facturas}
                    clave={(f) => f.numero}
                    columnas={[
                        { titulo: 'Factura', celda: (f) => <Link href={`/facturas/${f.id}`} className="underline decoration-campo underline-offset-4 hover:decoration-tinta">{f.numero}</Link> },
                        { titulo: 'Vence', celda: (f) => fecha(f.vence) },
                        { titulo: 'Estado', celda: (f) => <EstadoFactura f={f} /> },
                        { titulo: 'Total', derecha: true, celda: (f) => pesos(f.total) },
                        { titulo: 'Saldo', derecha: true, celda: (f) => <strong className="font-medium">{pesos(f.saldo)}</strong> },
                        { titulo: 'Acción', derecha: true, celda: (f) => f.saldo > 0 && <Link href={`/facturas/${f.id}/abonos/crear`} aria-label={`Abonar a ${f.numero}`} className="font-medium text-activo-texto underline underline-offset-2">Abonar</Link> },
                    ]}
                />
                <Lista>
                    {facturas.map((f) => (
                        <li key={f.numero} className="flex items-center gap-3 py-3">
                            <Link href={`/facturas/${f.id}`} className="min-w-0 flex-1">
                                <span className="block font-medium">{f.numero}</span>
                                <span className="mb-1 block text-sm text-suave">Vence {fecha(f.vence)}</span>
                                <EstadoFactura f={f} />
                            </Link>
                            <div className="flex flex-none flex-col items-end gap-1.5">
                                <span className="font-semibold">{pesos(f.saldo)}</span>
                                {f.saldo > 0 && <Enlace icono="abonar" href={`/facturas/${f.id}/abonos/crear`} aria-label={`Abonar a ${f.numero}`}>Abonar</Enlace>}
                            </div>
                        </li>
                    ))}
                </Lista>
            </Seccion>

            <Abonos abonos={abonos} />
            {recordando && recordatorio && <Recordatorio {...recordatorio} cerrar={() => setRecordando(false)} />}
        </Marco>
    );
}
