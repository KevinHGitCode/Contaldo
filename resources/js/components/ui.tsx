import { Link, usePage } from '@inertiajs/react';
import { useEffect, type ComponentProps, type ReactNode } from 'react';
import { anotar, anterior } from '@/lib/rastro';

const TRAZOS = {
    sol: 'M10 6.8a3.2 3.2 0 1 0 0 6.4a3.2 3.2 0 0 0 0-6.4M10 2.2v1.6M10 16.2v1.6M2.2 10h1.6M16.2 10h1.6M4.5 4.5l1.1 1.1M14.4 14.4l1.1 1.1M15.5 4.5l-1.1 1.1M5.6 14.4l-1.1 1.1',
    luna: 'M16.8 11.6A7 7 0 0 1 8.4 3.2a7 7 0 1 0 8.4 8.4z',
    menu: 'M3.5 5.5h13M3.5 10h13M3.5 14.5h13',
    abrirPanel: 'M3 4h14v12H3zM7.5 4v12M11 8l2 2-2 2',
    ocultarPanel: 'M3 4h14v12H3zM7.5 4v12M13 8l-2 2 2 2',
    empresa: 'M4 17V3.5h8V17M12 8h4v9M2.5 17h15M6.8 6.8h2.4M6.8 10h2.4M6.8 13.2h2.4',
    usuario: 'M10 3.2a3.2 3.2 0 1 0 0 6.4a3.2 3.2 0 0 0 0-6.4M3.8 16.8c.5-3.2 3-4.8 6.2-4.8s5.7 1.6 6.2 4.8',
    usuarios: 'M7.5 3.8a2.8 2.8 0 1 0 0 5.6a2.8 2.8 0 0 0 0-5.6M2 16.2c.4-2.9 2.6-4.3 5.5-4.3s5.1 1.4 5.5 4.3M13 4.1a2.7 2.7 0 0 1 0 5.1M15 12.3c1.7.6 2.7 1.9 3 3.9',
    mensaje: 'M10 3a7 7 0 0 0-6 10.6L3 17l3.5-.9A7 7 0 1 0 10 3M7 8.7h6M7 11.5h4',
    panel: 'M3.5 16.5h13M5.5 13.5V9.5M10 13.5V4M14.5 13.5V7',
    opciones: 'M6.5 7.5L10 4l3.5 3.5M6.5 12.5L10 16l3.5-3.5',
    cartera: 'M10 3a7 7 0 1 0 0 14a7 7 0 0 0 0-14M10 6.2V10l2.6 1.8',
    clientes: 'M3 8 4.5 3.5h11L17 8M4 9v7.5h12V9M3 8c0 2.4 3.5 2.4 3.5 0 0 2.4 3.5 2.4 3.5 0 0 2.4 3.5 2.4 3.5 0 0 2.4 3.5 2.4 3.5 0z',
    facturas: 'M4.5 2.8h11v14.4l-2.7-1.6-2.8 1.6-2.8-1.6-2.7 1.6zM7.5 7h5M7.5 10.5h5',
    productos: 'M10 2.6 16.8 6v8L10 17.4 3.2 14V6zM3.2 6 10 9.5 16.8 6M10 9.5v7.9',
    cerrar: 'M5 5l10 10M15 5L5 15',
    salir: 'M8 3.5H4.5v13H8M12 6.5l3.5 3.5-3.5 3.5M15 10H8',
    atras: 'M12.5 4l-6 6 6 6',
    sigue: 'M7.5 4l6 6-6 6',
    mas: 'M10 4v12M4 10h12',
    listo: 'M4 10.5l4 4 8-9',
    editar: 'M12.8 4.2l3 3L7 16l-3.7.7L4 13zM11 6l3 3',
    borrar: 'M3.5 5.5h13M8 5.5V3.2h4v2.3M5 5.5l.8 11.3h8.4L15 5.5M8.4 8.8v4.7M11.6 8.8v4.7',
    anular: 'M10 2.8a7.2 7.2 0 1 0 0 14.4a7.2 7.2 0 0 0 0-14.4M5 5l10 10',
    abonar: 'M2.5 5h15v10h-15zM10 7.8a2.2 2.2 0 1 0 0 4.4a2.2 2.2 0 0 0 0-4.4M5 10h.1M15 10h.1',
    encender: 'M10 3v7M6 5.3a6.3 6.3 0 1 0 8 0',
    documento: 'M2.5 4.5h15v11h-15zM5.2 8h4M5.2 11.5h4M12 8.5h3M12 11.5h3',
    telefono: 'M5.5 2.8h9v14.4h-9zM9 14.6h2',
    lugar: 'M10 17.4s5.5-5 5.5-9.1a5.5 5.5 0 0 0-11 0c0 4.1 5.5 9.1 5.5 9.1M10 6.6a1.9 1.9 0 1 0 0 3.8a1.9 1.9 0 0 0 0-3.8',
    calendario: 'M3.2 4.8h13.6v12H3.2zM3.2 8.4h13.6M7 3v3.2M13 3v3.2',
    codigo: 'M3 5v10M6 5v10M8.5 5v10M12 5v10M14 5v10M17 5v10',
    unidad: 'M3.5 7.5h13v9h-13zM3.5 7.5L5 3.8h10l1.5 3.7M8 10.8h4',
    correo: 'M2.8 4.8h14.4v10.4H2.8zM3 5.2l7 5.6 7-5.6',
    candado: 'M4.5 9h11v8h-11zM6.8 9V6.3a3.2 3.2 0 0 1 6.4 0V9M10 12.2v1.8',
    buscar: 'M8.8 3.5a5.3 5.3 0 1 0 0 10.6a5.3 5.3 0 0 0 0-10.6M12.7 12.7L17 17',
    imprimir: 'M6 7V3h8v4M6 14H3.5V7h13v7H14M6 11.5h8V17H6z',
    descargar: 'M10 3v9.5M6 9l4 4 4-4M4 16.5h12',
    entrar: 'M12 3.5h3.5v13H12M8 6.5l3.5 3.5L8 13.5M11 10H3.5',
};

export function Icono({ de, size = 20 }: { de: keyof typeof TRAZOS; size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="flex-none">
            <path d={TRAZOS[de]} />
        </svg>
    );
}

export function Marca() {
    return (
        <svg width="28" height="28" viewBox="0 0 30 30" aria-hidden>
            <rect width="30" height="30" rx="9" className="fill-boton" />
            <path d="M20.5 10.2a7 7 0 1 0 0 9.6" fill="none" className="stroke-boton-texto" strokeWidth="3" strokeLinecap="round" />
            <circle cx="21" cy="15" r="2.2" fill="#0098f2" />
        </svg>
    );
}

export function Logo() {
    return (
        <span className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
            <Marca />
            Contaldo
        </span>
    );
}

const FORMA = 'inline-flex min-h-11 md:min-h-10 items-center justify-center gap-2 rounded-full border px-5 font-medium disabled:opacity-50';
const ESTILO = {
    primario: 'border-boton bg-boton text-boton-texto',
    peligro: 'border-transparent bg-error-fondo text-error',
    secundario: 'border-transparent bg-linea text-tinta',
};
type Trazo = keyof typeof TRAZOS;
type Estilo = { estilo?: keyof typeof ESTILO; icono?: Trazo };

export function Boton({ estilo = 'primario', icono, className = '', children, ...props }: ComponentProps<'button'> & Estilo) {
    return <button type="button" className={`${FORMA} ${ESTILO[estilo]} ${className}`} {...props}>{icono && <Icono de={icono} size={18} />}{children}</button>;
}

export function Enlace({ estilo = 'primario', icono, className = '', children, ...props }: ComponentProps<typeof Link> & Estilo) {
    return <Link className={`${FORMA} ${ESTILO[estilo]} ${className}`} {...props}>{icono && <Icono de={icono} size={18} />}{children}</Link>;
}

/** Sale de la aplicación: se abre en otra pestaña. */
export function EnlaceExterno({ estilo = 'primario', icono, className = '', children, ...props }: ComponentProps<'a'> & Estilo) {
    return <a target="_blank" rel="noreferrer" className={`${FORMA} ${ESTILO[estilo]} ${className}`} {...props}>{icono && <Icono de={icono} size={18} />}{children}</a>;
}

// Vacío, la etiqueta parece el texto de ejemplo; al escribir sube al borde. Va después del control para reaccionar a él (peer).
const SUBE = 'pointer-events-none absolute -top-2.5 left-2.5 px-1 text-[13px] leading-5 text-suave bg-[linear-gradient(transparent_50%,var(--sup)_50%)] peer-focus:text-tinta transition-[top,left,font-size] duration-150 ease-out motion-reduce:transition-none peer-[:placeholder-shown:not(:focus)]:top-4 peer-[:placeholder-shown:not(:focus)]:left-10 peer-[:placeholder-shown:not(:focus)]:text-[15px]';
export const CONTROL = 'peer w-full rounded-campo border bg-superficie pr-3.5 pl-11 placeholder:text-transparent focus:placeholder:text-suave';

type EnvolturaProps = { id: string; etiqueta: string; icono: Trazo; ayuda?: ReactNode; error?: string; className?: string; children: ReactNode };

/** Icono, etiqueta que sube y nota. El control es `children`: lleva la clase CONTROL y siempre un placeholder. */
export function Envoltura({ id, etiqueta, icono, ayuda, error, className = '', children }: EnvolturaProps) {
    const nota = error ?? ayuda;
    return (
        <div className={className}>
            <div className="relative">
                {children}
                <label htmlFor={id} className={SUBE}>{etiqueta}</label>
                <span className="pointer-events-none absolute top-[17px] left-3.5 text-suave"><Icono de={icono} size={18} /></span>
            </div>
            {nota && <p id={`${id}-nota`} className={`mt-1 text-sm ${error ? 'font-medium text-error' : 'text-suave'}`}>{nota}</p>}
        </div>
    );
}

type Comun = { id: string; etiqueta: string; icono: Trazo; ayuda?: string; error?: string };
const atributos = ({ id, ayuda, error }: Comun) => ({ id, name: id, 'aria-invalid': !!error, 'aria-describedby': (error ?? ayuda) ? `${id}-nota` : undefined });
const borde = (error?: string) => (error ? 'border-error' : 'border-campo');

export function Campo({ id, etiqueta, icono, ayuda, error, className, ...props }: ComponentProps<'input'> & Comun) {
    const comun = { id, etiqueta, icono, ayuda, error };
    return (
        <Envoltura {...comun} className={className}>
            <input {...atributos(comun)} placeholder=" " className={`${CONTROL} h-[52px] ${borde(error)}`} {...props} />
        </Envoltura>
    );
}

export function AreaTexto({ id, etiqueta, icono, ayuda, error, className, ...props }: ComponentProps<'textarea'> & Comun) {
    const comun = { id, etiqueta, icono, ayuda, error };
    return (
        <Envoltura {...comun} className={className}>
            <textarea {...atributos(comun)} placeholder=" " className={`${CONTROL} block py-3.5 ${borde(error)}`} {...props} />
        </Envoltura>
    );
}

export function Selector({ id, etiqueta, icono, ayuda, error, className, opciones, ...props }: ComponentProps<'select'> & Comun & { opciones: string[] | Record<string, string> }) {
    const comun = { id, etiqueta, icono, ayuda, error };
    return (
        <Envoltura {...comun} className={className}>
            <select {...atributos(comun)} className={`${CONTROL} h-[52px] selector cursor-pointer pr-10 disabled:cursor-not-allowed disabled:text-suave ${borde(error)}`} {...props}>
                <option value="" disabled>Elige una</option>
                {(Array.isArray(opciones) ? opciones.map((o) => [o, o]) : Object.entries(opciones)).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
            </select>
            <span className="pointer-events-none absolute inset-y-0 right-3 grid rotate-90 place-items-center text-suave"><Icono de="sigue" size={16} /></span>
        </Envoltura>
    );
}

const TONO = {
    bien: 'bg-activo text-activo-texto',
    error: 'bg-error-fondo text-error',
    alerta: 'bg-alerta-fondo text-alerta',
    neutro: 'bg-linea text-tinta',
};
export type Tono = keyof typeof TONO;

export function Etiqueta({ tono, children }: { tono: Tono; children: ReactNode }) {
    return <span className={`inline-block rounded-md px-2 py-0.5 text-sm font-medium whitespace-nowrap ${TONO[tono]}`}>{children}</span>;
}

/** Sin `volver` es una lista del menú. Con él, vuelve a donde uno estaba; `volver` es el destino si se llegó directo. */
export function Titulo({ children, detalle, volver, acciones }: { children: string; detalle?: ReactNode; volver?: { a: string; texto: string }; acciones?: ReactNode }) {
    const { url } = usePage();
    const destino = volver && (anterior(url) ?? volver);
    useEffect(() => anotar(url, children, !volver), [url, children, !volver]);

    return (
        <header>
            {destino && (
                <Link href={destino.a} className="-mt-2 -ml-[5px] inline-flex min-h-11 items-center gap-1.5 font-medium text-suave hover:text-tinta">
                    <Icono de="atras" size={18} />
                    {destino.texto}
                </Link>
            )}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                    <h1 style={{ viewTransitionName: volver && 'registro' }} className="text-2xl leading-tight font-semibold tracking-tight wrap-anywhere md:text-[26px]">{children}</h1>
                    {detalle && <p className="mt-1 text-suave">{detalle}</p>}
                </div>
                {acciones && <div className="flex flex-wrap gap-2.5">{acciones}</div>}
            </div>
        </header>
    );
}

export type Columna<T> = { titulo: string; celda: (fila: T) => ReactNode; derecha?: boolean; marca?: ReactNode; pie?: ReactNode };

/** Tabla en portátil. Cada pantalla muestra una lista propia en celular. */
export function Tabla<T>({ columnas, filas, clave }: { columnas: Columna<T>[]; filas: T[]; clave: (fila: T) => string | number }) {
    return (
        <div className="hidden overflow-x-auto rounded-tarjeta border border-linea bg-superficie px-2.5 md:block">
            <table className="w-full tabular-nums">
                <thead>
                    <tr>
                        {columnas.map((c) => (
                            <th key={c.titulo} scope="col" className={`px-3.5 py-3 text-sm font-medium text-suave ${c.derecha ? 'text-right' : 'text-left'}`}>{c.marca} {c.titulo}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {filas.map((fila) => (
                        <tr key={clave(fila)} className="border-t border-linea">
                            {columnas.map((c, i) => {
                                const Celda = i === 0 ? 'th' : 'td';
                                return <Celda key={c.titulo} scope={i === 0 ? 'row' : undefined} className={`px-3.5 py-3 ${i === 0 ? 'font-medium' : ''} ${c.derecha ? 'text-right whitespace-nowrap' : 'text-left'}`}>{c.celda(fila)}</Celda>;
                            })}
                        </tr>
                    ))}
                </tbody>
                {columnas.some((c) => c.pie) && (
                    <tfoot>
                        <tr className="border-t-2 border-campo font-semibold">
                            {columnas.map((c, i) => {
                                const Celda = i === 0 ? 'th' : 'td';
                                return <Celda key={c.titulo} scope={i === 0 ? 'row' : undefined} className={`px-3.5 py-3.5 ${c.derecha ? 'text-right whitespace-nowrap' : 'text-left'}`}>{c.pie}</Celda>;
                            })}
                        </tr>
                    </tfoot>
                )}
            </table>
        </div>
    );
}

/** Contenedor de la lista para celular. */
export function Lista({ children }: { children: ReactNode }) {
    return <ul className="divide-y divide-linea rounded-tarjeta border border-linea bg-superficie px-4 tabular-nums md:hidden">{children}</ul>;
}

export function Cifra({ titulo, valor, nota, alerta }: { titulo: string; valor: string; nota?: string; alerta?: boolean }) {
    return (
        <div className="flex-1 basis-[112px]">
            <p className="text-suave">{titulo}</p>
            <p className={`text-[22px] leading-tight font-semibold tracking-tight whitespace-nowrap md:text-[26px] ${alerta ? 'text-error' : ''}`}>{valor}</p>
            {nota && <p className="text-sm text-suave">{nota}</p>}
        </div>
    );
}

export function Seccion({ titulo, vacio, children }: { titulo: string; vacio?: string; children: ReactNode }) {
    return (
        <section className="mt-7">
            <h2 className="mb-3 text-lg font-semibold tracking-tight">{titulo}</h2>
            {vacio ? <p className="rounded-tarjeta border border-linea bg-superficie p-6 text-suave">{vacio}</p> : children}
        </section>
    );
}
