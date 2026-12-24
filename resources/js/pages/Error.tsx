import { Head } from '@inertiajs/react';
import { Enlace, Logo } from '@/components/ui';

const ERRORES = {
    400: ['Dirección dañada', 'No pudimos leer esta dirección', 'Revisa que esté completa o vuelve al inicio.'],
    403: ['Sin permiso', 'No tienes permisos suficientes', 'Tu cuenta no puede abrir esta página.'],
    404: ['No encontrado', 'Esta página no existe', 'Revisa la dirección o vuelve al inicio.'],
    429: ['Demasiados intentos', 'Demasiados intentos seguidos', 'Espera un minuto y vuelve a probar.'],
    500: ['Error', 'Algo falló de nuestro lado', 'Vuelve al inicio e intenta de nuevo.'],
};

export default function Error({ codigo }: { codigo: keyof typeof ERRORES }) {
    const [pestana, titulo, texto] = ERRORES[codigo];
    return (
        <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col items-start justify-center gap-4 px-5">
            <Head title={pestana} />
            <Logo />
            <p className="mt-4 text-suave tabular-nums">Error {codigo}</p>
            <h1 className="-mt-2 text-3xl font-semibold tracking-tight">{titulo}</h1>
            <p className="text-suave">{texto}</p>
            <Enlace icono="atras" href="/inicio">Volver al inicio</Enlace>
        </main>
    );
}
