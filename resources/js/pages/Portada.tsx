import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import '@fontsource/caveat/latin-600.css';
import Burbuja from '@/components/Burbuja';
import { Logo } from '@/components/ui';
import { pesos } from '@/lib/formato';
import { EDADES, type Compartido, type Edad } from '@/lib/tipos';

// Ejemplo fijo, con las mismas cifras inventadas de la demo.
const FIADOS = [['La 45', '850 mil'], ['Don Ramiro', '300 o 500'], ['Los Pinos', 'preguntar'], ['El Vecino', '640 mil']];
const ATRASADOS = [['Tienda Doña Gloria', 74], ['Rapitienda Los Pinos', 66], ['Granero La Esquina', 45]] as const;
const CARTERA: Record<Edad, number> = { 'al-dia': 6_910_000, '1-30': 2_380_000, '31-60': 1_260_000, 'mas-60': 1_060_000 };
const MENSAJE = `Hola, Tienda Doña Gloria. Le escribimos de Distribuidora El Surtidor.

Tiene estas facturas vencidas:
FC-000118, venció el 10/10/2026 (74 días): $ 650.000
FC-000126, venció el 10/11/2026 (43 días): $ 480.000
FC-000134, venció el 10/12/2026 (13 días): $ 320.000

Total vencido: $ 1.450.000

¿Cuándo podemos pasar por el abono? Gracias.`;
const PERSONAS = [
    { rol: 'admin', nombre: 'Laura', foto: 'laura', titulo: 'Administrador, en la oficina', hace: 'Define cupos, emite facturas, revisa el recaudo y anula los errores dejando registro.', entrar: 'Entrar como administrador' },
    { rol: 'cobrador', nombre: 'Andrés', foto: 'andres', titulo: 'Cobrador, en la calle', hace: 'Ve a quién cobrar, registra el abono desde el celular y envía el recordatorio.', entrar: 'Entrar como cobrador' },
];

const AUTOR = [
    ['Portafolio', 'https://kevinhdiaz.com'],
    ['LinkedIn', 'https://www.linkedin.com/in/kevin-diaz-garcia-846999240/'],
    ['GitHub', 'https://github.com/KevinHGitCode'],
    ['Instagram', 'https://www.instagram.com/kevin.hdiaz/'],
];

const PILDORA = 'inline-flex min-h-12 items-center justify-center rounded-full px-7 font-medium transition-colors';
const NEGRA = `${PILDORA} bg-boton text-boton-texto hover:bg-[#383838]`;
const SECCION = 'mx-auto max-w-[1200px] px-5 pt-24 md:px-6 md:pt-32';
const H2 = 'text-[34px] leading-[1.1] font-semibold tracking-[-0.035em] text-balance md:text-5xl';
const H3 = 'text-[26px] font-semibold tracking-[-0.03em]';
const TARJETA = 'aparece flex flex-col gap-7 rounded-tarjeta p-7 md:p-8';

/** Objeto de escritorio, solo adorno: no cabe en pantallas angostas. */
function Objeto({ de, ancho, alto, sombra = true, className }: { de: string; ancho: number; alto: number; sombra?: boolean; className: string }) {
    return (
        <div aria-hidden className={`pointer-events-none absolute hidden min-[1180px]:block ${sombra ? 'drop-shadow-[10px_16px_14px_rgb(20_28_45/.26)]' : ''} ${className}`}>
            <img src={`/img/${de}.webp`} alt="" width={ancho} height={alto} className="block h-auto w-full" />
        </div>
    );
}

function Renglon({ children, valor, className = '' }: { children: ReactNode; valor: ReactNode; className?: string }) {
    return <div className={`flex justify-between gap-3 ${className}`}><span>{children}</span><span className="whitespace-nowrap">{valor}</span></div>;
}

export default function Portada({ demo }: { demo: boolean }) {
    const { usuario } = usePage<Partial<Compartido>>().props;
    const entrada = usuario ? { href: '/inicio', texto: 'Ir a la aplicación' } : { href: '/ingreso', texto: demo ? 'Probar la demo' : 'Entrar' };
    const total = Object.values(CARTERA).reduce((a, b) => a + b, 0);
    const edades = (Object.keys(EDADES) as Edad[]).map((e) => ({ ...EDADES[e], valor: CARTERA[e], parte: (CARTERA[e] / total) * 100 }));

    return (
        <div className="solo-claro overflow-x-clip bg-fondo text-base text-tinta md:text-[17px]">
            <Head title="Quién te debe, cuánto y desde cuándo">
                <meta head-key="descripcion" name="description" content="Contaldo lleva las facturas a crédito, los abonos y los cobros de una distribuidora. Demo con datos inventados." />
            </Head>

            <header className="relative z-10 mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-5 py-5 md:px-6">
                <Logo />
                <nav aria-label="Secciones" className="hidden gap-8 font-medium md:flex">
                    {[['#producto', 'El producto'], ['#preguntas', 'Qué responde'], ['#edades', 'Cartera por edades'], ['#roles', 'Roles']].map(([a, texto]) => <a key={a} href={a} className="hover:text-activo-texto">{texto}</a>)}
                </nav>
                <Link href={entrada.href} className={`${NEGRA} min-h-11 px-5`}>{usuario ? 'Ir a la aplicación' : 'Entrar'}</Link>
            </header>

            <main>
                <section className="relative px-5 pt-10 md:px-6 md:pt-16">
                    <Objeto de="clip" ancho={174} alto={571} sombra={false} className="top-2 left-[4vw] w-[58px] rotate-[28deg]" />
                    <Objeto de="teclado" ancho={1000} alto={441} className="top-[300px] -left-[190px] w-[440px] rotate-[14deg]" />
                    <Objeto de="portatil" ancho={900} alto={1226} className="-top-4 left-[max(50%+460px,100%-220px)] w-[370px] -rotate-[16deg]" />
                    <Objeto de="calculadora" ancho={500} alto={769} className="top-[590px] left-[max(50%+475px,99%-196px)] w-[196px] rotate-[11deg]" />

                    <div className="relative mx-auto max-w-[780px] text-center">
                        <h1 className="text-[44px] leading-[1.04] font-semibold tracking-[-0.045em] text-balance md:text-[76px]">Quién te debe, cuánto y desde cuándo</h1>
                        <p className="mx-auto mt-6 max-w-[560px] text-lg text-balance text-suave md:text-xl">Contaldo reemplaza el cuaderno de fiados de tu distribuidora: facturas a crédito, abonos y cobros en un solo lugar.</p>
                        <div className="mt-8 flex flex-wrap justify-center gap-3">
                            <Link href={entrada.href} className={NEGRA}>{entrada.texto}</Link>
                            <a href="#producto" className={`${PILDORA} border border-[#c4c4c4] bg-superficie hover:border-tinta`}>Ver cómo funciona</a>
                        </div>
                        {demo && <p className="mt-4 text-[15px] text-suave">Sin registro. Todos los datos son inventados.</p>}
                    </div>

                    <div className="relative mx-auto mt-14 flex max-w-[940px] flex-col items-center gap-6 md:mt-16 md:flex-row md:items-start md:justify-center md:gap-0">
                        <div className="hoja w-full max-w-[440px] flex-none pt-11 pr-6 pb-8 pl-[62px] text-[27px] shadow-[0_24px_44px_-16px_rgb(20_28_45/.3)] md:-mr-9 md:min-h-[470px] md:w-[440px] md:-rotate-[5deg] md:pr-[70px]">
                            <p className="text-[34px]">Fiados diciembre</p>
                            <Renglon valor={<s>800 mil</s>}>Doña Gloria</Renglon>
                            <p className="text-right">pagó 150?</p>
                            {FIADOS.map(([quien, cuanto]) => <Renglon key={quien} valor={cuanto}>{quien}</Renglon>)}
                            <p className="text-error">¿desde cuándo?</p>
                        </div>

                        <div className="relative w-full max-w-[500px] rounded-md bg-superficie text-base shadow-[0_28px_54px_-16px_rgb(20_28_45/.34)] md:mt-5 md:rotate-2">
                            <img src="/img/pinza.webp" alt="" width={300} height={433} className="absolute -top-[66px] right-9 w-[76px]" />
                            <div className="px-6 pt-7 pb-5 md:px-8">
                                <p className="text-[15px] text-suave">Factura a crédito</p>
                                <p className="text-[28px] leading-tight font-semibold tracking-[-0.03em]">FC-000118</p>
                            </div>
                            <dl className="grid grid-cols-2 gap-3.5 border-y border-linea px-6 py-4 md:px-8">
                                <div><dt className="text-[15px] text-suave">Cliente</dt><dd className="font-medium">Tienda Doña Gloria</dd></div>
                                <div><dt className="text-[15px] text-suave">Venció</dt><dd className="font-medium">10/10/2026</dd></div>
                            </dl>
                            <div className="flex flex-col gap-2 px-6 py-[18px] tabular-nums md:px-8">
                                <Renglon valor={pesos(400_000)}>40 × Galletas surtidas</Renglon>
                                <Renglon valor={pesos(400_000)}>160 × Pasta 250 g</Renglon>
                            </div>
                            <div className="flex flex-col gap-1.5 border-t border-linea px-6 pt-4 pb-5 tabular-nums md:px-8">
                                <Renglon valor={pesos(800_000)}>Total</Renglon>
                                <Renglon valor={`− ${pesos(150_000)}`}>Abonos</Renglon>
                                <Renglon valor={<span className="text-[28px] font-semibold tracking-[-0.03em]">{pesos(650_000)}</span>} className="items-baseline font-medium">Saldo</Renglon>
                                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[15px]">
                                    <span className="rounded-md bg-error px-3 py-1 font-medium text-white">74 días de mora</span>
                                    <span className="text-suave">Documento sin validez fiscal</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="producto" className={SECCION}>
                    <div className="aparece mx-auto max-w-[680px] text-center">
                        <h2 className={H2}>Abres el panel y ya sabes a quién cobrar</h2>
                        <p className="mt-4 text-balance text-suave">Lo que te deben, lo vencido y lo recaudado este mes, calculado con cada factura y cada abono.</p>
                    </div>
                    <div className="gira mt-10 overflow-hidden rounded-tarjeta border border-[#d4d4d4] bg-superficie shadow-[0_40px_80px_-30px_rgb(20_28_45/.45)] md:mt-14">
                        <div aria-hidden className="flex items-center gap-2 border-b border-linea bg-[#f1f1f1] px-4 py-3">
                            {[0, 1, 2].map((i) => <span key={i} className="size-3 rounded-full bg-[#cfcfcf]" />)}
                            <span className="mx-auto rounded-md bg-superficie px-10 py-1 text-[13px] text-suave">contaldo / panel</span>
                        </div>
                        <img src="/img/panel.webp" alt="Panel de Contaldo: total por cobrar, vencido, recaudo del mes, cartera por edades y mayores deudores" width={2000} height={1250} loading="lazy" className="block h-auto w-full" />
                    </div>
                </section>

                <section id="preguntas" className={SECCION}>
                    <h2 className={`aparece max-w-[640px] ${H2}`}>Tres preguntas que el cuaderno no contesta</h2>
                    <div className="mt-10 grid gap-5 md:mt-12 lg:grid-cols-3">
                        <div className={`${TARJETA} bg-[#cfeafa]`}>
                            <div><h3 className={H3}>Quién</h3><p className="mt-2 text-[#2c3a48]">Los más atrasados aparecen primero, para saber a quién visitar hoy.</p></div>
                            <ul className="mt-auto divide-y divide-linea rounded-campo bg-superficie px-4 py-1.5 text-base">
                                {ATRASADOS.map(([quien, mora]) => <li key={quien} className="flex justify-between gap-2 py-3"><span className="font-medium">{quien}</span><span className="whitespace-nowrap">{mora} días</span></li>)}
                            </ul>
                        </div>
                        <div className={`${TARJETA} border border-linea bg-superficie`}>
                            <div><h3 className={H3}>Cuánto</h3><p className="mt-2 text-suave">El saldo se calcula con cada abono. Y cada tienda tiene su cupo, para no fiar de más.</p></div>
                            <div className="mt-auto tabular-nums">
                                <p className="text-[15px] text-suave">Cupo disponible de Doña Gloria</p>
                                <p className="text-[44px] leading-tight font-semibold tracking-[-0.04em]">{pesos(550_000)}</p>
                                <div className="mt-3 h-3.5 overflow-hidden rounded-full bg-linea"><div className="h-full w-[72.5%] bg-boton" /></div>
                                <Renglon valor={`Cupo ${pesos(2_000_000)}`} className="mt-2 text-[15px] text-suave">Debe {pesos(1_450_000)}</Renglon>
                            </div>
                        </div>
                        <div className={`${TARJETA} bg-[#171717] text-white`}>
                            <div><h3 className={H3}>Desde cuándo</h3><p className="mt-2 text-[#c4c4c4]">La mora se cuenta sola desde el vencimiento. Si vence hoy, todavía está al día.</p></div>
                            <div className="mt-auto">
                                <p className="text-[#c4c4c4]">Venció el 10 de octubre</p>
                                <p className="mt-1 text-[72px] leading-none font-semibold tracking-[-0.05em]">74 días</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="edades" className={SECCION}>
                    <div className="aparece flex flex-wrap items-end justify-between gap-6">
                        <h2 className={`flex-[1_1_440px] ${H2}`}>Toda la cartera, ordenada por edad</h2>
                        <p className="flex-[0_1_420px] text-suave">Entre más vieja la deuda, más difícil cobrarla. Contaldo la separa en cuatro grupos y te lleva a las facturas de cada uno.</p>
                    </div>
                    <div aria-hidden className="aparece mt-10 flex h-24 gap-1 overflow-hidden rounded-3xl md:h-32">
                        {edades.map((e) => <div key={e.texto} className="rounded-md" style={{ flex: e.parte, background: e.color }} />)}
                    </div>
                    <dl className="mt-6 grid grid-cols-2 gap-6 tabular-nums lg:grid-cols-4">
                        {edades.map((e) => (
                            <div key={e.texto}>
                                <dt className="flex items-center gap-2 text-suave"><span className="size-3 rounded" style={{ background: e.color }} />{e.texto}</dt>
                                <dd className="text-[22px] font-semibold tracking-[-0.03em] md:text-[30px]">{pesos(e.valor)}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <section className={`${SECCION} grid items-center gap-10 lg:grid-cols-2 lg:gap-14`}>
                    <div className="aparece">
                        <h2 className={H2}>El mensaje de cobro ya viene escrito</h2>
                        <p className="mt-5 max-w-[460px] text-lg text-suave">Contaldo arma el recordatorio con cada factura vencida, sus días de mora y el saldo. Lo lees, abres WhatsApp y lo envías tú.</p>
                    </div>
                    <div className="aparece rounded-tarjeta bg-[#e9e2d8] px-5 py-9 md:p-10">
                        <div className="ml-auto max-w-[448px] text-base drop-shadow-sm"><Burbuja hora="10:24 a. m.">{MENSAJE}</Burbuja></div>
                    </div>
                </section>

                <section id="roles" className={SECCION}>
                    <h2 className={`aparece ${H2}`}>Uno factura, el otro cobra</h2>
                    <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-16">
                        {PERSONAS.map((p) => (
                            <div key={p.rol} className="aparece border-t-2 border-tinta pt-6">
                                <img src={`/img/perfil-${p.foto}.webp`} alt="" width={256} height={256} loading="lazy" className="size-16 rounded-full" />
                                <h3 className={`mt-4 ${H3}`}>{p.titulo}</h3>
                                <p className="mt-2 text-suave">{p.hace}</p>
                                {demo && !usuario && <Link href="/ingreso/demo" method="post" data={{ rol: p.rol }} as="button" className="mt-3 inline-flex min-h-11 items-center font-medium text-activo-texto underline decoration-1 underline-offset-4">{p.entrar}</Link>}
                            </div>
                        ))}
                    </div>
                </section>

                <section className="relative mt-24 overflow-hidden bg-[#0d0a09] text-white md:mt-32">
                    <img src="/img/cierre-cuaderno.webp" alt="" width={1920} height={1080} loading="lazy" className="absolute inset-0 size-full object-cover object-right opacity-60 md:opacity-100" />
                    <div className="relative mx-auto max-w-[1200px] px-5 py-28 md:px-6 md:py-44">
                        <h2 className="max-w-[520px] text-[42px] leading-[1.05] font-semibold tracking-[-0.04em] md:text-[64px]">Cierra el cuaderno de fiados</h2>
                        <Link href={entrada.href} className={`${PILDORA} mt-8 bg-white text-[#171717] hover:bg-[#e6e6e6]`}>{entrada.texto}</Link>
                    </div>
                </section>
            </main>

            <footer className="bg-[#171717] text-[15px] text-[#b5b5b5]">
                {demo && (
                    <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-10 gap-y-4 px-5 pt-12 pb-8 md:px-6">
                        <div>
                            <p className="text-xl font-semibold tracking-tight text-white">Diseño y desarrollo: Kevin Díaz</p>
                            <p className="mt-1">¿Quieres un sistema así para tu negocio? Escríbeme.</p>
                        </div>
                        <ul className="flex flex-wrap gap-x-7">
                            {AUTOR.map(([nombre, url]) => (
                                <li key={nombre}>
                                    <a href={url} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center font-medium text-white decoration-1 underline-offset-4 hover:underline">
                                        {nombre}<span className="sr-only"> de Kevin Díaz, se abre en otra pestaña</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-3 border-t border-white/15 px-5 py-6 md:px-6">
                    <span>Contaldo, proyecto de portafolio</span>
                    <span>Empresa, personas y datos ficticios. Documentos sin validez fiscal.</span>
                </div>
            </footer>
        </div>
    );
}
