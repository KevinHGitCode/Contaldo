import { Head } from '@inertiajs/react';
import { Enlace, Logo } from '@/components/ui';

export default function Error({ codigo }: { codigo: 403 | 404 }) {
    const prohibido = codigo === 403;
    return (
        <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col items-start justify-center gap-4 px-5">
            <Head title={prohibido ? 'Sin permiso' : 'No encontrado'} />
            <Logo />
            <p className="mt-4 text-suave tabular-nums">Error {codigo}</p>
            <h1 className="-mt-2 text-3xl font-semibold tracking-tight">{prohibido ? 'No tienes permisos suficientes' : 'Esta página no existe'}</h1>
            <p className="text-suave">{prohibido ? 'Tu cuenta no puede abrir esta página.' : 'Revisa la dirección o vuelve al inicio.'}</p>
            <Enlace icono="atras" href="/inicio">Volver al inicio</Enlace>
        </main>
    );
}
