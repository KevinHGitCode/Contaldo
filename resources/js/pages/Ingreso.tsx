import { Head, Link, useForm } from '@inertiajs/react';
import { Boton, Campo, Icono, Logo } from '@/components/ui';

const ROLES = [
    { rol: 'admin', nombre: 'Administrador', hace: 'Factura y controla', foto: 'laura' },
    { rol: 'cobrador', nombre: 'Cobrador', hace: 'Cobra en la calle', foto: 'andres' },
];

export default function Ingreso({ demo }: { demo: boolean }) {
    const { data, setData, post, processing, errors, reset } = useForm({ email: '', password: '' });

    return (
        <main className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:p-4">
            <Head title="Ingreso" />
            {/* La pintura va siempre oscura arriba: el texto se lee igual en modo claro y oscuro. */}
            <div className="relative h-[230px] overflow-hidden bg-[#0c1a2b] text-white lg:order-last lg:h-auto lg:rounded-tarjeta">
                <img src="/img/ingreso.webp" alt="" className="absolute inset-0 size-full object-cover object-[50%_72%] lg:object-bottom" />
                <div aria-hidden className="absolute inset-0 bg-linear-to-b from-[#0c1a2b]/85 via-[#0c1a2b]/65 via-45% lg:via-[#0c1a2b]/25 to-transparent" />
                <p className="relative max-w-[560px] p-5 text-[26px] leading-[1.1] font-semibold tracking-[-0.035em] text-balance lg:p-10 lg:text-5xl">Quién te debe, cuánto y desde cuándo</p>
            </div>

            <div className="mx-auto flex w-full max-w-[520px] flex-col justify-center px-5 py-8 lg:px-10 lg:py-10">
                <Logo />
                <h1 className="mt-8 text-4xl font-semibold tracking-tight">{demo ? 'Entra a la demo' : 'Ingresa'}</h1>

                {demo && (
                    <>
                        <p className="mt-2 mb-5 text-suave">Elige un rol. No necesitas registrarte.</p>
                        <div className="flex flex-wrap gap-3">
                            {ROLES.map(({ rol, nombre, hace, foto }) => (
                                <Link key={rol} href="/ingreso/demo" method="post" data={{ rol }} as="button" className="flex flex-1 basis-[200px] items-center gap-3 rounded-tarjeta border border-campo bg-superficie p-3 text-left transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                                    <img src={`/img/perfil-${foto}.webp`} alt="" width={48} height={48} className="size-12 flex-none rounded-full" />
                                    <span className="flex-1">
                                        <span className="block font-semibold">{nombre}</span>
                                        <span className="block text-sm text-suave">{hace}</span>
                                    </span>
                                    <span className="lg:hidden"><Icono de="sigue" /></span>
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
            </div>
        </main>
    );
}
