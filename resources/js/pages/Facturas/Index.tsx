import { Link, router, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
import BarraFiltros from '@/components/BarraFiltros';
import EstadoFactura from '@/components/EstadoFactura';
import Marco from '@/components/Marco';
import { Enlace, Icono, Lista, Tabla, Titulo } from '@/components/ui';
import { fecha, pesos } from '@/lib/formato';
import { EDADES, type Compartido, type Edad, type Factura } from '@/lib/tipos';

type Fila = Factura & { cliente: string };
type Pagina = { data: Fila[]; total: number; current_page: number; last_page: number; prev_page_url: string | null; next_page_url: string | null };

const ESTADOS: Record<string, string> = { Todas: '', Vencidas: 'vencida', Pendientes: 'pendiente', Parciales: 'parcial', Pagadas: 'pagada', Anuladas: 'anulada' };

export default function Index({ facturas, estado, busca: inicial, edad, cliente }: { facturas: Pagina; estado: string; busca: string; edad: Edad | null; cliente: { id: number; nombre: string } | null }) {
    const { usuario } = usePage<Compartido>().props;
    const [busca, setBusca] = useState(inicial);
    const espera = useRef<ReturnType<typeof setTimeout>>(undefined);

    const consultar = (filtro: string, texto: string) => {
        clearTimeout(espera.current);
        router.get('/facturas', { ...(edad && { edad }), ...(cliente && { cliente: cliente.id }), ...(filtro && { estado: filtro }), ...(texto.trim() && { busca: texto.trim() }) }, { preserveState: true, preserveScroll: true, replace: true });
    };

    return (
        <Marco titulo="Facturas">
            <Titulo detalle={facturas.total === 1 ? '1 factura' : `${facturas.total} facturas`} acciones={usuario.admin && <Enlace icono="mas" href="/facturas/crear">Nueva factura</Enlace>}>Facturas</Titulo>
            <BarraFiltros
                opciones={Object.keys(ESTADOS)}
                filtro={Object.keys(ESTADOS).find((k) => ESTADOS[k] === estado) ?? 'Todas'}
                onFiltro={(f) => consultar(ESTADOS[f], busca)}
                busca={busca}
                onBusca={(t) => {
                    setBusca(t);
                    clearTimeout(espera.current);
                    espera.current = setTimeout(() => consultar(estado, t), 300);
                }}
                placeholder="Buscar por número o cliente"
            />

            {(edad || cliente) && (
                <Link href="/facturas" aria-label="Quitar este filtro y ver todas" className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-campo bg-activo px-3.5 font-medium text-activo-texto md:min-h-10">
                    {[cliente?.nombre, edad && EDADES[edad].texto].filter(Boolean).join(', ')}
                    <Icono de="cerrar" size={16} />
                </Link>
            )}

            {facturas.data.length === 0 ? (
                <p className="rounded-tarjeta border border-linea bg-superficie p-8 text-center text-suave">Ninguna factura coincide.</p>
            ) : (
                <>
                    <Tabla
                        filas={facturas.data}
                        clave={(f) => f.id}
                        columnas={[
                            { titulo: 'Factura', celda: (f) => <Link href={`/facturas/${f.id}`} className="whitespace-nowrap underline decoration-campo underline-offset-4 hover:decoration-tinta">{f.numero}</Link> },
                            { titulo: 'Cliente', celda: (f) => f.cliente },
                            { titulo: 'Emitida', celda: (f) => <span className="text-suave">{fecha(f.emitida)}</span> },
                            { titulo: 'Vence', celda: (f) => fecha(f.vence) },
                            { titulo: 'Estado', celda: (f) => <EstadoFactura f={f} /> },
                            { titulo: 'Total', derecha: true, celda: (f) => pesos(f.total) },
                            { titulo: 'Saldo', derecha: true, celda: (f) => <strong className="font-medium">{pesos(f.saldo)}</strong> },
                        ]}
                    />
                    <Lista>
                        {facturas.data.map((f) => (
                            <li key={f.id}>
                                <Link href={`/facturas/${f.id}`} className="flex items-center justify-between gap-3 py-3">
                                    <span className="min-w-0"><span className="block font-medium">{f.numero}</span><span className="mb-1 block text-sm text-suave">{f.cliente}</span><EstadoFactura f={f} /></span>
                                    <span className="flex-none text-right"><span className="block font-semibold">{pesos(f.saldo)}</span><span className="block text-sm text-suave">vence {fecha(f.vence)}</span></span>
                                </Link>
                            </li>
                        ))}
                    </Lista>
                </>
            )}

            {facturas.last_page > 1 && (
                <nav aria-label="Páginas" className="mt-5 flex items-center justify-between gap-3">
                    {facturas.prev_page_url ? <Enlace estilo="secundario" icono="atras" href={facturas.prev_page_url}>Anterior</Enlace> : <span />}
                    <span className="text-suave">Página {facturas.current_page} de {facturas.last_page}</span>
                    {facturas.next_page_url ? <Enlace estilo="secundario" icono="sigue" className="flex-row-reverse" href={facturas.next_page_url}>Siguiente</Enlace> : <span />}
                </nav>
            )}
        </Marco>
    );
}
