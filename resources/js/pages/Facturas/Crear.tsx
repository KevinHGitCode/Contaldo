import { useForm } from '@inertiajs/react';
import Buscador from '@/components/Buscador';
import Marco from '@/components/Marco';
import { Boton, Campo, CONTROL, Envoltura, Icono, Titulo } from '@/components/ui';
import { dias, documento, pesos } from '@/lib/formato';
import type { Cliente } from '@/lib/tipos';

type Opcion = Pick<Cliente, 'id' | 'nombre' | 'documento' | 'plazo_dias' | 'disponible' | 'vencido' | 'mora'>;
type Producto = { id: number; codigo: string; nombre: string; precio: number };
type Props = { clientes: Opcion[]; productos: Producto[]; hoy: string; cliente: number | null };

const sumarDias = (iso: string, n: number) => {
    const d = new Date(`${iso}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
};

export default function Crear({ clientes, productos, hoy, cliente: inicial }: Props) {
    const previo = clientes.find((c) => c.id === inicial);
    const { data, setData, post, processing, errors: e } = useForm({
        cliente_id: previo?.id ?? null as number | null,
        fecha_vencimiento: previo ? sumarDias(hoy, previo.plazo_dias) : '',
        confirma_mora: false,
        lineas: [] as { producto_id: number; cantidad: string }[],
    });
    const errors = e as Record<string, string | undefined>;

    const cliente = clientes.find((c) => c.id === data.cliente_id);
    const lineas = data.lineas.map((l) => ({ ...l, producto: productos.find((p) => p.id === l.producto_id)! }));
    // Vista previa: el total que vale lo calcula el servidor al emitir.
    const total = lineas.reduce((suma, l) => suma + l.producto.precio * Number(l.cantidad), 0);
    const excede = cliente !== undefined && total > cliente.disponible;
    const incompleta = !cliente || lineas.length === 0 || lineas.some((l) => !Number(l.cantidad));
    const bloqueada = processing || incompleta || excede || (cliente.vencido > 0 && !data.confirma_mora);

    const elegir = (c: Opcion | null) =>
        setData((d) => ({ ...d, cliente_id: c?.id ?? null, fecha_vencimiento: c ? sumarDias(hoy, c.plazo_dias) : '', confirma_mora: false }));
    const cambiar = (id: number, cantidad: string) =>
        setData('lineas', data.lineas.map((l) => (l.producto_id === id ? { ...l, cantidad: cantidad.replace(/\D/g, '').slice(0, 5) } : l)));

    return (
        <Marco titulo="Nueva factura">
            <Titulo volver={{ a: '/facturas', texto: 'Facturas' }}>Nueva factura</Titulo>

            <form
                noValidate
                className="mt-6 flex flex-wrap items-start gap-5"
                onSubmit={(ev) => {
                    ev.preventDefault();
                    if (!bloqueada) post('/facturas');
                }}
            >
                <div className="flex min-w-0 flex-[999_1_460px] flex-col gap-5">
                    <section className="grid gap-5 rounded-tarjeta border border-linea bg-superficie p-5 md:grid-cols-[1fr_200px]">
                        {cliente ? (
                            <Envoltura id="cliente" etiqueta="Cliente" icono="clientes" ayuda={documento(cliente.documento)} error={errors.cliente_id}>
                                <button id="cliente" type="button" title="Cambiar de cliente" onClick={() => elegir(null)} className={`${CONTROL} flex min-h-[52px] items-center justify-between gap-3 border-campo py-1.5 text-left`}>
                                    <span className="font-medium">{cliente.nombre}</span>
                                    <span className="font-medium text-activo-texto">Cambiar</span>
                                </button>
                            </Envoltura>
                        ) : (
                            <Buscador autoFocus etiqueta="Cliente" placeholder="Busca por nombre o documento" opciones={clientes} texto={(c) => `${c.nombre} ${c.documento} ${documento(c.documento)}`} detalle={(c) => `libre ${pesos(c.disponible)}`} onElegir={elegir} error={errors.cliente_id} />
                        )}
                        <Campo id="fecha_vencimiento" etiqueta="Vence" icono="calendario" type="date" min={hoy} disabled={!cliente} value={data.fecha_vencimiento} error={errors.fecha_vencimiento} ayuda={cliente && `Plazo de ${dias(cliente.plazo_dias)}`} onChange={(ev) => setData('fecha_vencimiento', ev.target.value)} />
                    </section>

                    <section className="rounded-tarjeta border border-linea bg-superficie p-5">
                        <Buscador
                            key={data.cliente_id}
                            autoFocus={!!cliente}
                            etiqueta="Agregar producto"
                            placeholder="Busca por nombre o código"
                            opciones={productos.filter((p) => !data.lineas.some((l) => l.producto_id === p.id))}
                            texto={(p) => `${p.nombre} ${p.codigo}`}
                            detalle={(p) => pesos(p.precio)}
                            onElegir={(p) => setData('lineas', [...data.lineas, { producto_id: p.id, cantidad: '1' }])}
                            error={errors.lineas}
                        />
                        {lineas.length > 0 && (
                            <ul className="mt-4 divide-y divide-linea border-t border-linea tabular-nums">
                                {lineas.map(({ producto: p, cantidad }, i) => (
                                    <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                                        <span className="min-w-0 flex-[1_1_150px]"><span className="block font-medium">{p.nombre}</span><span className="block text-sm text-suave">{pesos(p.precio)} cada uno</span></span>
                                        <input inputMode="numeric" aria-label={`Cantidad de ${p.nombre}`} aria-invalid={!!errors[`lineas.${i}.cantidad`]} value={cantidad} onChange={(ev) => cambiar(p.id, ev.target.value)} onFocus={(ev) => ev.target.select()} className="h-11 w-20 rounded-campo border border-campo bg-superficie px-3 text-right" />
                                        <span className="ml-auto w-28 text-right font-medium">{pesos(p.precio * Number(cantidad))}</span>
                                        <button type="button" aria-label={`Quitar ${p.nombre}`} onClick={() => setData('lineas', data.lineas.filter((l) => l.producto_id !== p.id))} className="grid size-11 place-items-center rounded-campo text-suave hover:text-tinta"><Icono de="cerrar" size={18} /></button>
                                        {errors[`lineas.${i}.cantidad`] && <p className="w-full text-sm font-medium text-error">{errors[`lineas.${i}.cantidad`]}</p>}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>

                <aside className="flex-[1_1_300px] rounded-tarjeta border border-linea bg-superficie p-5 tabular-nums md:p-6">
                    <p className="text-suave">Total</p>
                    <p className="text-4xl font-semibold tracking-tight">{pesos(total)}</p>
                    {cliente && (
                        <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-2 border-t border-linea pt-4">
                            <dt className="text-suave">Cupo disponible</dt>
                            <dd className="font-medium">{pesos(cliente.disponible)}</dd>
                            <dt className="text-suave">{excede ? 'Se pasa por' : 'Le quedaría'}</dt>
                            <dd className={`font-medium ${excede ? 'text-error' : ''}`}>{pesos(Math.abs(cliente.disponible - total))}</dd>
                        </dl>
                    )}
                    <div aria-live="polite">
                        {(excede || errors.total) && (
                            <p className="mt-4 rounded-campo bg-error-fondo px-3.5 py-3 font-medium text-error">
                                {errors.total ?? (cliente!.disponible ? 'Supera el cupo disponible. Baja las cantidades o quita un producto.' : 'Este cliente no tiene cupo disponible.')}
                            </p>
                        )}
                    </div>
                    {cliente && cliente.vencido > 0 && (
                        <div className="mt-4 rounded-campo bg-alerta-fondo px-3.5 py-3 text-alerta">
                            <p className="font-medium">Tiene {pesos(cliente.vencido)} vencidos. La deuda más antigua lleva {dias(cliente.mora)}.</p>
                            <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-2.5">
                                <input type="checkbox" className="size-5" checked={data.confirma_mora} onChange={(ev) => setData('confirma_mora', ev.target.checked)} />
                                Facturar de todos modos
                            </label>
                            {errors.confirma_mora && <p className="text-sm font-medium">{errors.confirma_mora}</p>}
                        </div>
                    )}
                    <Boton type="submit" icono="facturas" disabled={bloqueada} className="mt-5 w-full md:min-h-12">Emitir factura</Boton>
                    <p className="mt-3 text-sm text-suave">Una vez emitida no se edita: si hay un error, se anula y se hace otra. Documento sin validez fiscal.</p>
                </aside>
            </form>
        </Marco>
    );
}
