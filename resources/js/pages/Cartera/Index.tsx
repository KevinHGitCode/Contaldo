import { Link } from '@inertiajs/react';
import BarraFiltros, { simple } from '@/components/BarraFiltros';
import { enlace, Mora, Muestra, Valor } from '@/components/Edades';
import Marco from '@/components/Marco';
import { Lista, Tabla, Titulo } from '@/components/ui';
import { EDADES, type Edad } from '@/lib/tipos';
import { fecha, pesos } from '@/lib/formato';
import { useFiltro } from '@/lib/useFiltro';

type Deudor = { id: number; nombre: string; saldo: number; vencido: number; mora: number; edades: number[]; factura: number };

const FILTROS: Record<string, (d: Deudor) => boolean> = {
    Todos: () => true,
    Vencidos: (d) => d.mora > 0,
    'Más de 30 días': (d) => d.mora > 30,
    'Más de 60 días': (d) => d.mora > 60,
};

export default function Index({ clientes, edades, hoy }: { clientes: Deudor[]; edades: Edad[]; hoy: string }) {
    const barra = useFiltro(Object.keys(FILTROS));
    const visibles = clientes.filter((d) => FILTROS[barra.filtro](d) && simple(d.nombre).includes(simple(barra.busca.trim())));
    const sumar = (de: (d: Deudor) => number) => visibles.reduce((s, d) => s + de(d), 0);
    const total = sumar((d) => d.saldo);
    const totales = edades.map((edad, i) => ({ edad, valor: sumar((d) => d.edades[i]) }));
    // El total de un rango solo se puede abrir si no hay filtro: la lista de facturas mostraría más que esa suma.
    const todos = visibles.length === clientes.length;

    return (
        <Marco titulo="Cartera">
            <Titulo detalle={`Al ${fecha(hoy)}. Los más atrasados van primero.`}>Cartera por edades</Titulo>
            <BarraFiltros {...barra} placeholder="Buscar cliente" />

            {visibles.length === 0 ? (
                <p className="rounded-tarjeta border border-linea bg-superficie p-8 text-center text-suave">{clientes.length ? 'Ningún cliente coincide.' : 'Nadie debe nada.'}</p>
            ) : (
                <>
                    <section aria-label="Total por edades" className="mb-4 rounded-tarjeta border border-linea bg-superficie p-4 tabular-nums md:hidden">
                        <p className="text-suave">Total por cobrar</p>
                        <p className="text-[26px] leading-tight font-semibold tracking-tight">{pesos(total)}</p>
                        <dl className="mt-3 divide-y divide-linea border-t border-linea">
                            {totales.map(({ edad, valor }) => (
                                <div key={edad} className="flex min-h-11 items-center justify-between gap-3">
                                    <dt className="flex items-center gap-2 text-suave"><Muestra edad={edad} />{EDADES[edad].texto}</dt>
                                    <dd className="font-medium">{todos ? <Valor valor={valor} edad={edad} /> : pesos(valor)}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>

                    <Tabla
                        filas={visibles}
                        clave={(d) => d.id}
                        columnas={[
                            { titulo: 'Cliente', celda: (d) => (<><Link href={`/clientes/${d.id}`} className={enlace}>{d.nombre}</Link><Mora mora={d.mora} /></>), pie: visibles.length === 1 ? 'Total, 1 cliente' : `Total, ${visibles.length} clientes` },
                            ...totales.map(({ edad, valor }, i) => ({
                                titulo: EDADES[edad].texto,
                                marca: <Muestra edad={edad} />,
                                derecha: true,
                                celda: (d: Deudor) => <Valor valor={d.edades[i]} edad={edad} cliente={d} />,
                                pie: todos ? <Valor valor={valor} edad={edad} /> : pesos(valor),
                            })),
                            { titulo: 'Total', derecha: true, celda: (d) => <strong className="font-semibold">{pesos(d.saldo)}</strong>, pie: pesos(total) },
                            { titulo: 'Acción', derecha: true, celda: (d) => <Link href={`/facturas/${d.factura}/abonos/crear`} aria-label={`Abonar a la factura más antigua de ${d.nombre}`} className="font-medium text-activo-texto underline underline-offset-2">Abonar</Link> },
                        ]}
                    />
                    <Lista>
                        {visibles.map((d) => (
                            <li key={d.id}>
                                <Link href={`/clientes/${d.id}`} className="flex min-h-[72px] items-center justify-between gap-3 py-3">
                                    <span className="min-w-0"><span className="block font-medium">{d.nombre}</span><Mora mora={d.mora} /></span>
                                    <span className="flex-none text-right"><span className="block font-semibold">{pesos(d.saldo)}</span><span className="block text-sm text-suave">{d.vencido === 0 ? 'nada vencido' : d.vencido === d.saldo ? 'todo vencido' : `vencido ${pesos(d.vencido)}`}</span></span>
                                </Link>
                            </li>
                        ))}
                    </Lista>
                </>
            )}
        </Marco>
    );
}
