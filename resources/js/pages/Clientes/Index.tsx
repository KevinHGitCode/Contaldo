import { Link, usePage } from '@inertiajs/react';
import BarraFiltros, { simple } from '@/components/BarraFiltros';
import Copiar from '@/components/Copiar';
import EstadoCliente from '@/components/EstadoCliente';
import Marco from '@/components/Marco';
import { Enlace, Lista, Tabla, Titulo } from '@/components/ui';
import { documento, pesos } from '@/lib/formato';
import type { Cliente, Compartido } from '@/lib/tipos';
import { useFiltro } from '@/lib/useFiltro';

const FILTROS: Record<string, (c: Cliente) => boolean> = {
    Todos: () => true,
    'Con mora': (c) => c.mora > 0,
    'Sin cupo': (c) => c.disponible === 0,
    Inactivos: (c) => !c.activo,
};

export default function Index({ clientes }: { clientes: Cliente[] }) {
    const { usuario } = usePage<Compartido>().props;
    const barra = useFiltro(Object.keys(FILTROS));

    const texto = simple(barra.busca.trim());
    const cifras = texto.replace(/[.\s]/g, '');
    const visibles = clientes.filter(
        (c) => FILTROS[barra.filtro](c) && (simple(c.nombre).includes(texto) || (/^\d/.test(cifras) && c.documento.includes(cifras))),
    );
    const activos = clientes.filter((c) => c.activo).length;

    return (
        <Marco titulo="Clientes">
            <Titulo detalle={`${clientes.length} clientes, ${activos} activos`} acciones={usuario.admin && <Enlace icono="mas" href="/clientes/crear">Nuevo cliente</Enlace>}>Clientes</Titulo>

            <BarraFiltros {...barra} placeholder="Buscar por nombre o documento" />

            {visibles.length === 0 ? (
                <p className="rounded-tarjeta border border-linea bg-superficie p-8 text-center text-suave">Ningún cliente coincide.</p>
            ) : (
                <>
                    <Tabla
                        filas={visibles}
                        clave={(c) => c.id}
                        columnas={[
                            { titulo: 'Cliente', celda: (c) => (<><Link href={`/clientes/${c.id}`} className="underline decoration-campo underline-offset-4 hover:decoration-tinta">{c.nombre}</Link><span className="block text-sm font-normal text-suave"><Copiar que="el documento">{documento(c.documento)}</Copiar></span></>) },
                            { titulo: 'Ciudad', celda: (c) => c.ciudad },
                            { titulo: 'Cupo', derecha: true, celda: (c) => pesos(c.cupo) },
                            { titulo: 'Saldo', derecha: true, celda: (c) => <strong className="font-medium">{pesos(c.saldo)}</strong> },
                            { titulo: 'Disponible', derecha: true, celda: (c) => pesos(c.disponible) },
                            { titulo: 'Estado', celda: (c) => <EstadoCliente cliente={c} /> },
                        ]}
                    />
                    <Lista>
                        {visibles.map((c) => (
                            <li key={c.id}>
                                <Link href={`/clientes/${c.id}`} className="flex min-h-[72px] items-center justify-between gap-3 py-3">
                                    <span className="min-w-0"><span className="mb-1 block font-medium">{c.nombre}</span><EstadoCliente cliente={c} /></span>
                                    <span className="flex-none text-right"><span className="block font-semibold">{pesos(c.saldo)}</span><span className="block text-sm text-suave">libre {pesos(c.disponible)}</span></span>
                                </Link>
                            </li>
                        ))}
                    </Lista>
                </>
            )}
        </Marco>
    );
}
