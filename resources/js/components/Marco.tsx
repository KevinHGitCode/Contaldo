import { Head, Link, usePage } from '@inertiajs/react';
import { useRef, useState, type ReactNode, type Ref } from 'react';
import { flushSync } from 'react-dom';
import Cuenta from '@/components/Cuenta';
import { Icono, Logo, Marca } from '@/components/ui';
import type { Compartido } from '@/lib/tipos';
import { useTema } from '@/lib/useTema';

const PANEL = { href: '/panel', texto: 'Panel', icono: 'panel' } as const;
const COMUNES = [
    { href: '/cartera', texto: 'Cartera', icono: 'cartera' },
    { href: '/clientes', texto: 'Clientes', icono: 'clientes' },
    { href: '/facturas', texto: 'Facturas', icono: 'facturas' },
] as const;

// Cada rol ve primero la pantalla en la que empieza su día.
const ADMIN = [PANEL, ...COMUNES, { href: '/productos', texto: 'Productos', icono: 'productos' }] as const;
const COBRADOR = [...COMUNES, PANEL] as const;

const CLAVE = 'menu-colapsado';
const PISTA = 'pointer-events-none absolute left-full z-20 ml-2 rounded-campo bg-boton px-2.5 py-1.5 text-[13px] font-medium whitespace-nowrap text-boton-texto opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100';
const BOTON = 'grid size-11 flex-none place-items-center rounded-campo text-suave hover:bg-linea hover:text-tinta';

/** Menú lateral que se colapsa en portátil. En celular, barra inferior y el mismo menú como panel deslizante. */
export default function Marco({ titulo, children }: { titulo: string; children: ReactNode }) {
    const { props, url } = usePage<Compartido>();
    const { usuario, aviso } = props;
    const [colapsado, setColapsado] = useState(() => localStorage.getItem(CLAVE) === '1');
    const tema = useTema();
    const alternador = useRef<HTMLButtonElement>(null);
    const panel = useRef<HTMLDialogElement>(null);
    const cerrarPanel = () => panel.current?.close();

    const alternar = () => {
        localStorage.setItem(CLAVE, colapsado ? '0' : '1');
        flushSync(() => setColapsado(!colapsado));
        alternador.current?.focus(); // el botón cambia de lugar: sin esto, el teclado pierde el foco
    };

    const opciones = (forma: 'lateral' | 'iconos' | 'barra') =>
        (usuario.admin ? ADMIN : COBRADOR).map(({ href, texto, icono }) => {
            const actual = url.startsWith(href) || (href === '/facturas' && url.startsWith('/abonos'));
            const caja = { lateral: 'h-11 gap-3 px-3', iconos: 'group relative h-11 justify-center', barra: 'flex-1 flex-col gap-0.5 py-2 text-[13px]' }[forma];
            return (
                <Link
                    key={href}
                    href={href}
                    onClick={cerrarPanel}
                    aria-current={actual ? 'page' : undefined}
                    className={`flex items-center rounded-campo font-medium ${caja} ${actual ? 'bg-linea text-tinta' : `text-suave ${forma === 'barra' ? '' : 'hover:text-tinta'}`}`}
                >
                    <Icono de={icono} />
                    <span className={forma === 'iconos' ? PISTA : undefined}>{texto}</span>
                </Link>
            );
        });

    const cabecera = (ocultar: () => void, ref?: Ref<HTMLButtonElement>) => (
        <div className="flex items-center justify-between gap-2 pl-2.5">
            <Link href="/inicio" onClick={cerrarPanel} aria-label="Contaldo, ir al inicio" className="rounded-campo"><Logo /></Link>
            <button ref={ref} type="button" aria-label="Ocultar menú" title="Ocultar menú" onClick={ocultar} className={BOTON}><Icono de="ocultarPanel" /></button>
        </div>
    );

    return (
        <div className="min-h-dvh md:flex">
            <Head title={titulo} />

            <aside className={`sticky top-0 z-10 hidden h-dvh flex-none flex-col gap-5 bg-fondo py-5 transition-[width] duration-200 motion-reduce:transition-none md:flex ${colapsado ? 'w-[72px] px-3.5' : 'w-[232px] px-4'}`}>
                {colapsado ? (
                    <button ref={alternador} type="button" aria-label="Abrir menú" onClick={alternar} className="group relative grid size-11 place-items-center rounded-campo hover:bg-linea">
                        <span className="group-hover:hidden group-focus-visible:hidden"><Marca /></span>
                        <span className="hidden group-hover:block group-focus-visible:block"><Icono de="abrirPanel" /></span>
                        <span aria-hidden className={PISTA}>Abrir menú</span>
                    </button>
                ) : (
                    cabecera(alternar, alternador)
                )}
                <nav aria-label="Módulos" className="flex flex-col gap-1">{opciones(colapsado ? 'iconos' : 'lateral')}</nav>
                <div className="mt-auto flex flex-col gap-2">
                    <button type="button" onClick={tema.cambiar} className={`flex h-11 items-center rounded-campo font-medium text-suave hover:text-tinta ${colapsado ? 'group relative justify-center' : 'gap-3 px-3'}`}>
                        <Icono de={tema.icono} />
                        <span className={colapsado ? PISTA : undefined}>{tema.texto}</span>
                    </button>
                    <Cuenta colapsado={colapsado} />
                </div>
            </aside>

            <div className="flex items-center gap-2 border-b border-linea bg-superficie py-1.5 pr-5 pl-2.5 md:hidden">
                <button type="button" aria-label="Abrir menú" onClick={() => panel.current?.showModal()} className={BOTON}><Icono de="menu" /></button>
                <span className="mr-auto"><Logo /></span>
                <button type="button" aria-label={tema.texto} title={tema.texto} onClick={tema.cambiar} className={BOTON}><Icono de={tema.icono} /></button>
                <Cuenta enCelular />
            </div>

            {/* Tocar el fondo cuenta como tocar el propio dialog. */}
            <dialog
                ref={panel}
                aria-label="Menú"
                onClick={(e) => e.target === e.currentTarget && cerrarPanel()}
                className="h-dvh max-h-none w-[280px] max-w-[85vw] -translate-x-full bg-fondo text-tinta transition-[translate,display,overlay] transition-discrete duration-200 backdrop:bg-[rgb(8_11_18/.55)] backdrop:backdrop-blur-[6px] open:translate-x-0 motion-reduce:transition-none starting:open:-translate-x-full"
            >
                <div className="flex h-full flex-col gap-5 px-4 py-5">
                    {cabecera(cerrarPanel)}
                    <nav aria-label="Módulos" className="flex flex-col gap-1">{opciones('lateral')}</nav>
                </div>
            </dialog>

            <main className="min-w-0 flex-1 px-5 pt-6 pb-28 md:px-[clamp(16px,3vw,44px)] md:pt-8 md:pb-10">
                {aviso && <p role="status" className="mb-5 rounded-campo bg-activo px-4 py-3 font-medium text-activo-texto">{aviso}</p>}
                {children}
            </main>

            <nav aria-label="Accesos rápidos" className="fixed inset-x-0 bottom-0 flex gap-1 border-t border-linea bg-superficie px-2.5 pt-2 pb-3 md:hidden">{opciones('barra')}</nav>
        </div>
    );
}
