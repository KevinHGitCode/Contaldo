import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import BarraFiltros, { simple } from '@/components/BarraFiltros';
import Marco from '@/components/Marco';
import Ventana from '@/components/Ventana';
import { Boton, Campo, Etiqueta, Lista, Selector, Tabla, Titulo } from '@/components/ui';
import { numero, pesos } from '@/lib/formato';
import { useFiltro } from '@/lib/useFiltro';

type Producto = { id: number; codigo: string; nombre: string; unidad: string; precio: number; activo: boolean; en_uso: boolean };

const FILTROS: Record<string, (p: Producto) => boolean> = {
    Todos: () => true,
    Activos: (p) => p.activo,
    Inactivos: (p) => !p.activo,
};

const Estado = ({ p }: { p: Producto }) => <Etiqueta tono={p.activo ? 'bien' : 'neutro'}>{p.activo ? 'Activo' : 'Inactivo'}</Etiqueta>;

export default function Index({ productos, unidades }: { productos: Producto[]; unidades: string[] }) {
    const barra = useFiltro(Object.keys(FILTROS));
    const [abierto, setAbierto] = useState<Producto | 'nuevo' | null>(null);

    const texto = simple(barra.busca.trim());
    const visibles = productos.filter((p) => FILTROS[barra.filtro](p) && simple(`${p.nombre} ${p.codigo}`).includes(texto));
    const activos = productos.filter((p) => p.activo).length;

    return (
        <Marco titulo="Productos">
            <Titulo detalle={`${productos.length} productos, ${activos} activos`} acciones={<Boton icono="mas" onClick={() => setAbierto('nuevo')}>Nuevo producto</Boton>}>Productos</Titulo>
            <BarraFiltros {...barra} placeholder="Buscar por nombre o código" />

            {visibles.length === 0 ? (
                <p className="rounded-tarjeta border border-linea bg-superficie p-8 text-center text-suave">Ningún producto coincide.</p>
            ) : (
                <>
                    <Tabla
                        filas={visibles}
                        clave={(p) => p.id}
                        columnas={[
                            { titulo: 'Producto', celda: (p) => p.nombre },
                            { titulo: 'Código', celda: (p) => <span className="text-suave">{p.codigo}</span> },
                            { titulo: 'Unidad', celda: (p) => p.unidad },
                            { titulo: 'Precio', derecha: true, celda: (p) => <strong className="font-medium">{pesos(p.precio)}</strong> },
                            { titulo: 'Estado', celda: (p) => <Estado p={p} /> },
                            { titulo: 'Acción', derecha: true, celda: (p) => <button type="button" aria-label={`Editar ${p.nombre}`} onClick={() => setAbierto(p)} className="-my-2 min-h-11 px-1 font-medium text-activo-texto underline underline-offset-2">Editar</button> },
                        ]}
                    />
                    <Lista>
                        {visibles.map((p) => (
                            <li key={p.id}>
                                <button type="button" onClick={() => setAbierto(p)} className="flex min-h-[68px] w-full items-center justify-between gap-3 py-3 text-left">
                                    <span className="min-w-0"><span className="block font-medium">{p.nombre}</span><span className="block text-sm text-suave">{p.codigo}, {p.unidad.toLowerCase()}</span></span>
                                    <span className="flex-none text-right"><span className="mb-1 block font-semibold">{pesos(p.precio)}</span><Estado p={p} /></span>
                                </button>
                            </li>
                        ))}
                    </Lista>
                </>
            )}

            {abierto && <Formulario unidades={unidades} producto={abierto === 'nuevo' ? null : abierto} cerrar={() => setAbierto(null)} />}
        </Marco>
    );
}

function Formulario({ producto, unidades, cerrar }: { producto: Producto | null; unidades: string[]; cerrar: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({
        nombre: producto?.nombre ?? '',
        codigo: producto?.codigo ?? '',
        unidad: producto?.unidad ?? '',
        precio: String(producto?.precio ?? ''),
    });
    const [borrando, setBorrando] = useState(false);
    const texto = (campo: 'nombre' | 'codigo' | 'unidad') => ({
        id: campo,
        value: data[campo],
        error: errors[campo],
        onChange: (e: { target: { value: string } }) => setData(campo, e.target.value),
    });

    if (producto && borrando) return <Borrar producto={producto} cancelar={() => setBorrando(false)} alBorrar={cerrar} />;

    return (
        <Ventana titulo={producto ? 'Editar producto' : 'Nuevo producto'} onCerrar={cerrar}>
            <form
                noValidate
                className="grid gap-5 pt-1.5 sm:grid-cols-2"
                onSubmit={(e) => {
                    e.preventDefault();
                    if (producto) put(`/productos/${producto.id}`, { onSuccess: cerrar });
                    else post('/productos', { onSuccess: cerrar });
                }}
            >
                <Campo etiqueta="Nombre" icono="productos" className="sm:col-span-2" {...texto('nombre')} />
                <Campo etiqueta="Código" icono="codigo" ayuda="No se puede repetir." {...texto('codigo')} />
                <Selector etiqueta="Unidad" icono="unidad" opciones={unidades} {...texto('unidad')} />
                <Campo
                    id="precio"
                    etiqueta="Precio de venta" icono="abonar"
                    className="sm:col-span-2"
                    inputMode="numeric"
                    ayuda={producto ? 'Cambiarlo no altera las facturas ya emitidas.' : undefined}
                    value={data.precio && numero(Number(data.precio))}
                    error={errors.precio}
                    onChange={(e) => setData('precio', e.target.value.replace(/\D/g, '').slice(0, 9))}
                />
                {producto?.en_uso && <p className="text-sm text-suave sm:col-span-2">Ya está en facturas, por eso no se puede borrar. Si no lo vendes más, desactívalo.</p>}
                <div className="mt-2 flex flex-wrap justify-end gap-2.5 sm:col-span-2">
                    {producto && !producto.en_uso && (
                        <Boton estilo="peligro" icono="borrar" className="mr-auto" disabled={processing} onClick={() => setBorrando(true)}>Borrar</Boton>
                    )}
                    {producto && (
                        <Boton estilo="secundario" icono="encender" disabled={processing} onClick={() => router.put(`/productos/${producto.id}/estado`, { activo: !producto.activo }, { onSuccess: cerrar })}>
                            {producto.activo ? 'Desactivar' : 'Activar'}
                        </Boton>
                    )}
                    <Boton type="submit" icono="listo" disabled={processing}>Guardar</Boton>
                </div>
            </form>
        </Ventana>
    );
}

function Borrar({ producto, cancelar, alBorrar }: { producto: Producto; cancelar: () => void; alBorrar: () => void }) {
    const { delete: borrar, processing, errors } = useForm({});
    const error = (errors as Record<string, string | undefined>).borrar;

    return (
        <Ventana titulo="¿Borrar este producto?" onCerrar={cancelar}>
            <p className="text-suave">Vas a borrar <strong className="font-medium text-tinta">{producto.nombre}</strong> del catálogo. No se puede deshacer.</p>
            {error && <p role="alert" className="mt-3 font-medium text-error">{error}</p>}
            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
                <Boton estilo="secundario" icono="cerrar" data-foco onClick={cancelar}>Cancelar</Boton>
                <Boton estilo="peligro" icono="borrar" disabled={processing} onClick={() => borrar(`/productos/${producto.id}`, { onSuccess: alBorrar })}>Borrar producto</Boton>
            </div>
        </Ventana>
    );
}
