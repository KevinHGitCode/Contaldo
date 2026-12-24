import { Head, Link, useForm } from '@inertiajs/react';
import { Boton, Campo, Icono, Logo } from '@/components/ui';

const ROLES = [
    { rol: 'admin', nombre: 'Administrador', hace: 'Factura y controla' },
    { rol: 'cobrador', nombre: 'Cobrador', hace: 'Cobra en la calle' },
];

export default function Ingreso({ demo }: { demo: boolean }) {
    const { data, setData, post, processing, errors, reset } = useForm({ email: '', password: '' });

    return (
        <main className="mx-auto flex min-h-dvh max-w-[520px] flex-col justify-center px-5 py-10">
            <Head title="Ingreso" />
            <Logo />
            <h1 className="mt-8 text-4xl font-semibold tracking-tight">{demo ? 'Entra a la demo' : 'Ingresa'}</h1>

            {demo && (
                <>
                    <p className="mt-2 mb-5 text-suave">Elige un rol. No necesitas registrarte.</p>
                    <div className="flex flex-wrap gap-3">
                        {ROLES.map(({ rol, nombre, hace }) => (
                            <Link key={rol} href="/ingreso/demo" method="post" data={{ rol }} as="button" className="flex flex-1 basis-[200px] items-center justify-between gap-2.5 rounded-tarjeta border border-campo bg-superficie px-[18px] py-[15px] text-left transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                                <span>
                                    <span className="block font-semibold">{nombre}</span>
                                    <span className="block text-sm text-suave">{hace}</span>
                                </span>
                                <Icono de="sigue" />
                            </Link>
                        ))}
                    </div>
                    <div className="mt-7 flex items-center gap-3.5 text-suave before:h-px before:flex-1 before:bg-linea after:h-px after:flex-1 after:bg-linea">o con tu cuenta</div>
                </>
            )}

            <form
                className="mt-6 flex flex-col gap-5"
                onSubmit={(e) => {
                    e.preventDefault();
                    post('/ingreso', { onError: () => reset('password') });
                }}
            >
                <Campo id="email" etiqueta="Correo" icono="correo" type="email" autoComplete="username" value={data.email} error={errors.email} onChange={(e) => setData('email', e.target.value)} />
                <Campo id="password" etiqueta="Contraseña" icono="candado" type="password" autoComplete="current-password" value={data.password} error={errors.password} onChange={(e) => setData('password', e.target.value)} />
                <Boton type="submit" icono="entrar" disabled={processing} className="mt-1 min-h-[52px]">Ingresar</Boton>
            </form>

            {demo && <p className="mt-6 text-suave">La empresa, las personas y las cifras son inventadas.</p>}
        </main>
    );
}
