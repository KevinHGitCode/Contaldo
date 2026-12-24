import { Head, Link, useForm } from '@inertiajs/react';
import { Boton, Campo, Icono, Logo } from '@/components/ui';

const ROLES = [
    { rol: 'admin', nombre: 'Administrador', hace: 'Factura y controla', foto: 'laura' },
    { rol: 'cobrador', nombre: 'Cobrador', hace: 'Cobra en la calle', foto: 'andres' },
];

export default function Ingreso({ demo }: { demo: boolean }) {
    const { data, setData, post, processing, errors, reset } = useForm({ email: '', password: '' });

    return (
        <main className="relative min-h-dvh lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:p-4">
            <Head title="Ingreso" />
            {/* En celular, el logo y el título van sobre la pintura, para que el formulario quepa sin bajar. */}
            <div className="absolute inset-x-0 top-0 h-[200px] overflow-hidden bg-[#0c1a2b] text-white lg:relative lg:order-last lg:h-auto lg:rounded-tarjeta">
                <img src="/img/ingreso.webp" alt="" className="absolute inset-0 size-full object-cover object-[50%_72%] lg:object-bottom" />
                <div aria-hidden className="absolute inset-0 bg-linear-to-b from-[#0c1a2b]/70 via-[#0c1a2b]/40 via-45% to-[#0c1a2b]/90 lg:from-[#0c1a2b]/85 lg:via-[#0c1a2b]/25 lg:to-transparent" />
                <p className="relative hidden max-w-[560px] p-10 text-5xl leading-[1.1] font-semibold tracking-[-0.035em] text-balance lg:block">Quién te debe, cuánto y desde cuándo</p>
            </div>

            <div className="relative mx-auto flex w-full max-w-[520px] flex-col justify-center px-5 pb-6 lg:p-10">
                <div className="flex h-[200px] flex-col justify-between py-5 max-lg:text-white max-lg:[color-scheme:dark] lg:h-auto lg:gap-8 lg:pt-0">
                    <Logo />
                    <div>
                        <h1 className="text-4xl font-semibold tracking-tight">{demo ? 'Entra a la demo' : 'Ingresa'}</h1>
                        {demo && <p className="mt-1.5 text-white/85 lg:text-suave">Elige un rol. No necesitas registrarte.</p>}
                    </div>
                </div>

                {demo && (
                    <>
                        <div className="mt-5 flex flex-wrap gap-3 lg:mt-0">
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
                        <div className="mt-5 flex items-center gap-3.5 text-suave before:h-px before:flex-1 before:bg-linea after:h-px after:flex-1 after:bg-linea">o con tu cuenta</div>
                    </>
                )}

                <form
                    className="mt-5 flex flex-col gap-4 lg:gap-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        post('/ingreso', { onError: () => reset('password') });
                    }}
                >
                    <Campo id="email" etiqueta="Correo" icono="correo" type="email" autoComplete="username" value={data.email} error={errors.email} onChange={(e) => setData('email', e.target.value)} />
                    <Campo id="password" etiqueta="Contraseña" icono="candado" type="password" autoComplete="current-password" value={data.password} error={errors.password} onChange={(e) => setData('password', e.target.value)} />
                    <Boton type="submit" icono="entrar" disabled={processing} className="mt-1 min-h-[52px]">Ingresar</Boton>
                </form>

                {demo && <p className="mt-5 text-suave">La empresa, las personas y las cifras son inventadas.</p>}
            </div>
        </main>
    );
}
