import { useForm } from '@inertiajs/react';
import Marco from '@/components/Marco';
import { Boton, Campo, Etiqueta, Titulo } from '@/components/ui';
import { dias, numero, pesos } from '@/lib/formato';
import { MEDIOS, type Factura, type Medio } from '@/lib/tipos';

type Props = { factura: Factura & { cliente: string }; hoy: string; clave: string };

export default function Crear({ factura: f, hoy, clave }: Props) {
    const { data, setData, post, processing, errors: e } = useForm({ valor: '', fecha: hoy, medio: 'efectivo' as Medio, clave });
    const errors = e as Record<string, string | undefined>;
    const valor = Number(data.valor);
    const excede = valor > f.saldo;
    const error = excede ? `No puede superar el saldo, que es de ${pesos(f.saldo)}.` : errors.valor;

    return (
        <Marco titulo="Registrar abono">
            <Titulo volver={{ a: `/facturas/${f.id}`, texto: f.numero }}>Registrar abono</Titulo>

            <form
                noValidate
                className="mt-6 max-w-[520px] rounded-tarjeta border border-linea bg-superficie p-5 tabular-nums md:p-6"
                onSubmit={(ev) => {
                    ev.preventDefault();
                    if (valor && !excede && !processing) post(`/facturas/${f.id}/abonos`);
                }}
            >
                <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2 rounded-campo bg-fondo p-4">
                    <div className="flex-[1_1_180px]">
                        <p className="font-medium">{f.cliente}</p>
                        <p className="text-sm text-suave">Saldo de {f.numero}</p>
                        <p className="text-[26px] leading-tight font-semibold tracking-tight">{pesos(f.saldo)}</p>
                    </div>
                    {f.mora > 0 && <Etiqueta tono="error">{dias(f.mora)} de mora</Etiqueta>}
                </div>

                <label htmlFor="valor" className="mt-5 block font-medium">¿Cuánto te pagó?</label>
                <div className="relative mt-1.5">
                    <span aria-hidden className="absolute inset-y-0 left-4 grid place-items-center text-2xl text-suave">$</span>
                    <input
                        id="valor"
                        autoFocus
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="0"
                        value={data.valor && numero(valor)}
                        aria-invalid={!!error}
                        aria-describedby="valor-nota"
                        onChange={(ev) => setData('valor', ev.target.value.replace(/\D/g, '').slice(0, 12))}
                        className={`h-16 w-full rounded-campo border bg-superficie pr-4 pl-10 text-[28px] font-semibold tracking-tight ${error ? 'border-error' : 'border-campo'}`}
                    />
                </div>
                <p id="valor-nota" aria-live="polite" className={`mt-1 min-h-5 text-sm ${error ? 'font-medium text-error' : 'text-suave'}`}>
                    {error ?? (valor === 0 ? '' : valor === f.saldo ? 'Con esto queda pagada.' : `Quedaría debiendo ${pesos(f.saldo - valor)}.`)}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                    <Boton estilo="secundario" onClick={() => setData('valor', String(f.saldo))}>Todo el saldo</Boton>
                    <Boton estilo="secundario" onClick={() => setData('valor', String(Math.ceil(f.saldo / 2)))}>La mitad</Boton>
                </div>

                <fieldset className="mt-5">
                    <legend className="font-medium">Medio de pago</legend>
                    <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-campo bg-fondo p-1">
                        {(Object.keys(MEDIOS) as Medio[]).map((m) => (
                            <label key={m} className="grid min-h-11 cursor-pointer place-items-center rounded-md font-medium text-suave has-checked:bg-boton has-checked:text-boton-texto has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#0098f2]">
                                <input type="radio" name="medio" className="sr-only" checked={data.medio === m} onChange={() => setData('medio', m)} />
                                {MEDIOS[m]}
                            </label>
                        ))}
                    </div>
                    {errors.medio && <p className="mt-1 text-sm font-medium text-error">{errors.medio}</p>}
                </fieldset>

                <Campo id="fecha" etiqueta="Fecha del pago" icono="calendario" type="date" className="mt-5" min={f.emitida} max={hoy} value={data.fecha} error={errors.fecha} onChange={(ev) => setData('fecha', ev.target.value)} />

                {errors.clave && <p role="alert" className="mt-4 font-medium text-error">{errors.clave}</p>}
                <Boton type="submit" icono="listo" disabled={!valor || excede || processing} className="mt-6 w-full md:min-h-12">{valor && !excede ? `Guardar abono de ${pesos(valor)}` : 'Guardar abono'}</Boton>
            </form>
        </Marco>
    );
}
