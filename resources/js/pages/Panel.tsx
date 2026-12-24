import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { enlace, Mora, Muestra, Valor } from '@/components/Edades';
import Marco from '@/components/Marco';
import { Enlace, Icono, Lista, Seccion, Tabla, Titulo } from '@/components/ui';
import { dias, pesos } from '@/lib/formato';
import { EDADES, type Cliente, type Compartido, type Edad } from '@/lib/tipos';

type Props = {
    hoy: string;
    total: number;
    vencido: number;
    edades: { edad: Edad; valor: number }[];
    recaudo: { mes: string; total: number; abonos: number };
    deudores: Pick<Cliente, 'id' | 'nombre' | 'saldo' | 'vencido' | 'mora'>[];
};

const CIFRA = 'text-[22px] leading-tight font-semibold tracking-tight whitespace-nowrap md:text-[28px]';

/** Cartera por edades. Va oculta al lector de pantalla porque la lista de abajo dice lo mismo con texto. */
function Barra({ edades, porcentaje }: { edades: Props['edades']; porcentaje: (n: number) => string }) {
    const [vista, setVista] = useState<{ edad: Edad; valor: number; x: number; y: number } | null>(null);

    return (
        <div aria-hidden onPointerLeave={() => setVista(null)} className="mt-6">
            <div className="flex h-6 gap-[3px] overflow-hidden rounded-campo md:h-7">
                {edades.filter((e) => e.valor > 0).map((e) => (
                    <div
                        key={e.edad}
                        onPointerMove={(p) => setVista({ ...e, x: Math.min(Math.max(p.clientX, 100), document.documentElement.clientWidth - 100), y: p.currentTarget.getBoundingClientRect().top - 10 })}
                        className={`min-w-1 rounded-[3px] transition-opacity motion-reduce:transition-none ${vista && vista.edad !== e.edad ? 'opacity-40' : ''}`}
                        style={{ flex: `${e.valor} 1 0`, background: EDADES[e.edad].color }}
                    />
                ))}
            </div>
            {vista && (
                <div style={{ left: vista.x, top: vista.y }} className="pointer-events-none fixed z-30 min-w-[168px] -translate-x-1/2 -translate-y-full rounded-tarjeta border border-[light-dark(var(--lin),#4a4a4a)] bg-[light-dark(#fff,#262626)] px-4 py-3 shadow-xl">
                    <p className="flex items-center gap-2 text-sm text-suave"><Muestra edad={vista.edad} />{EDADES[vista.edad].texto}</p>
                    <p className="mt-0.5 text-xl leading-tight font-semibold tracking-tight whitespace-nowrap">{pesos(vista.valor)}</p>
                    <p className="text-sm text-suave">{porcentaje(vista.valor)} del total</p>
                </div>
            )}
        </div>
    );
}

export default function Panel({ hoy, total, vencido, edades, recaudo, deudores }: Props) {
    const { usuario } = usePage<Compartido>().props;
    const porcentaje = (n: number) => `${((n / (total || 1)) * 100).toLocaleString('es-CO', { maximumFractionDigits: 1 })} %`;

    return (
        <Marco titulo="Panel">
            <Titulo detalle={hoy} acciones={usuario.admin && <Enlace icono="mas" href="/facturas/crear">Nueva factura</Enlace>}>Panel</Titulo>

            <section aria-label="Resumen" className="mt-6 rounded-tarjeta border border-linea bg-superficie p-5 tabular-nums md:p-7">
                <div className="flex flex-wrap items-end gap-x-5 gap-y-5 md:gap-x-10">
                    <div className="flex-[2_1_300px]">
                        <p className="text-suave">Total por cobrar</p>
                        <p className="text-[clamp(38px,4.2vw,56px)] leading-[1.08] font-semibold tracking-[-0.04em] whitespace-nowrap">{pesos(total)}</p>
                    </div>
                    <div className="flex-[1_1_130px]">
                        <p className="text-suave">Vencido</p>
                        <p className={CIFRA}>{vencido ? <Link href="/facturas?estado=vencida" className={enlace}>{pesos(vencido)}</Link> : pesos(0)}</p>
                        <p className="text-sm text-suave">{porcentaje(vencido)} del total</p>
                    </div>
                    <div className="flex-[1_1_130px]">
                        <p className="text-suave">Recaudo de {recaudo.mes}</p>
                        <p className={CIFRA}>{pesos(recaudo.total)}</p>
                        <p className="text-sm text-suave">{recaudo.abonos === 1 ? '1 abono' : `${recaudo.abonos} abonos`}</p>
                    </div>
                </div>

                {total > 0 && (
                    <>
                        <Barra edades={edades} porcentaje={porcentaje} />
                        <dl className="mt-4 grid gap-x-4 max-md:divide-y max-md:divide-linea md:grid-cols-4">
                            {edades.map(({ edad, valor }) => (
                                <div key={edad} className="max-md:flex max-md:min-h-11 max-md:items-center max-md:justify-between">
                                    <dt className="flex items-center gap-2 text-suave"><Muestra edad={edad} />{EDADES[edad].texto}</dt>
                                    <dd className="font-medium md:mt-0.5 md:text-lg"><Valor valor={valor} edad={edad} /> <span className="text-sm font-normal text-suave max-md:hidden">{porcentaje(valor)}</span></dd>
                                </div>
                            ))}
                        </dl>
                    </>
                )}
            </section>

            <Seccion titulo="Mayores deudores" vacio={deudores.length ? undefined : 'Nadie debe nada.'}>
                <Tabla
                    filas={deudores}
                    clave={(d) => d.id}
                    columnas={[
                        { titulo: 'Cliente', celda: (d) => <Link href={`/clientes/${d.id}`} className={enlace}>{d.nombre}</Link> },
                        { titulo: 'Saldo', derecha: true, celda: (d) => <strong className="font-semibold">{pesos(d.saldo)}</strong> },
                        { titulo: 'Vencido', derecha: true, celda: (d) => (d.vencido ? <Link href={`/facturas?estado=vencida&cliente=${d.id}`} aria-label={`${pesos(d.vencido)} vencido, ${d.nombre}. Ver facturas`} className={enlace}>{pesos(d.vencido)}</Link> : <span className="text-suave">–</span>) },
                        { titulo: 'Mora más antigua', derecha: true, celda: (d) => <span className={d.mora > 30 ? 'text-error' : d.mora ? '' : 'text-suave'}>{d.mora ? dias(d.mora) : 'Al día'}</span> },
                    ]}
                />
                <Lista>
                    {deudores.map((d) => (
                        <li key={d.id}>
                            <Link href={`/clientes/${d.id}`} className="flex min-h-16 items-center justify-between gap-3 py-2.5">
                                <span className="min-w-0"><span className="block font-medium">{d.nombre}</span><Mora mora={d.mora} /></span>
                                <span className="flex-none font-semibold">{pesos(d.saldo)}</span>
                            </Link>
                        </li>
                    ))}
                </Lista>
                <Link href="/cartera" className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-medium text-activo-texto">Ver toda la cartera<Icono de="sigue" size={16} /></Link>
            </Seccion>
        </Marco>
    );
}
