import { Link, usePage } from '@inertiajs/react';
import { Icono } from '@/components/ui';
import { ROLES, type Compartido } from '@/lib/tipos';

const OPCION = 'flex min-h-11 w-full items-center gap-2.5 rounded-campo px-3 font-medium hover:bg-linea';

// Solo las dos cuentas de la demo traen foto; las demás usan sus iniciales.
const FOTOS: Record<string, string> = { 'laura@contaldo.test': '/img/perfil-laura.webp', 'andres@contaldo.test': '/img/perfil-andres.webp' };

/** Botón con las iniciales y su menú. El navegador lo cierra con Escape o al tocar afuera (popover). */
export default function Cuenta({ enCelular = false, colapsado = false }: { enCelular?: boolean; colapsado?: boolean }) {
    const { usuario } = usePage<Compartido>().props;
    const id = enCelular ? 'cuenta-celular' : 'cuenta';
    const rol = ROLES[usuario.admin ? 'admin' : 'cobrador'];
    const iniciales = usuario.nombre.split(' ').slice(0, 2).map((p) => p[0]).join('');
    const foto = FOTOS[usuario.correo];
    const avatar = foto ? <img src={foto} alt="" width={36} height={36} className="size-9 flex-none rounded-full" /> : <span aria-hidden className="grid size-9 flex-none place-items-center rounded-full bg-activo text-[13px] font-semibold text-activo-texto">{iniciales}</span>;

    return (
        <>
            {enCelular || colapsado ? (
                <button type="button" popoverTarget={id} aria-label={`Cuenta de ${usuario.nombre}`} className={`grid size-11 place-items-center rounded-full ${enCelular ? '-mr-1' : 'mt-auto'}`}>{avatar}</button>
            ) : (
                <button type="button" popoverTarget={id} className="mt-auto flex w-full items-center gap-2.5 rounded-campo p-2 text-left hover:bg-linea">
                    {avatar}
                    <span className="min-w-0 flex-1 leading-snug">
                        <span className="block truncate font-medium">{usuario.nombre}</span>
                        <span className="block text-[13px] text-suave">{rol}</span>
                    </span>
                    <span className="text-suave"><Icono de="opciones" size={18} /></span>
                </button>
            )}

            <div id={id} popover="auto" className={`inset-auto rounded-tarjeta border border-linea bg-superficie p-1.5 text-tinta shadow-lg ${enCelular ? 'absolute top-14 right-4 w-64' : 'fixed bottom-[84px] left-4 w-[200px]'}`}>
                <div className="border-b border-linea px-3 pt-2 pb-3">
                    <p className="font-medium">{usuario.nombre}</p>
                    <p className="truncate text-sm text-suave">{usuario.correo}</p>
                    {enCelular && <p className="text-sm text-suave">{rol}</p>}
                </div>
                {usuario.admin && (
                    <div className="border-b border-linea py-1.5">
                        {([['/empresa', 'empresa', 'Mi empresa'], ['/usuarios', 'usuarios', 'Usuarios']] as const).map(([href, icono, texto]) => (
                            <Link key={href} href={href} onClick={() => document.getElementById(id)?.hidePopover()} className={OPCION}>
                                <span className="text-suave"><Icono de={icono} size={18} /></span>
                                {texto}
                            </Link>
                        ))}
                    </div>
                )}
                <Link href="/salir" method="post" as="button" className={`mt-1.5 ${OPCION}`}>
                    <span className="text-suave"><Icono de="salir" size={18} /></span>
                    Cerrar sesión
                </Link>
            </div>
        </>
    );
}
