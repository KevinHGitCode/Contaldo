import { router, useForm } from '@inertiajs/react';
import Marco from '@/components/Marco';
import { Boton, Campo, Enlace, Titulo } from '@/components/ui';
import { documento, numero, pesos } from '@/lib/formato';
import type { Cliente } from '@/lib/tipos';

const soloDigitos = (t: string) => t.replace(/\D/g, '').slice(0, 10);

export default function Formulario({ cliente }: { cliente: Cliente | null }) {
    const { data, setData, post, put, processing, errors } = useForm({
        nombre: cliente?.nombre ?? '',
        documento: cliente ? documento(cliente.documento) : '',
        telefono: cliente?.telefono ?? '',
        ciudad: cliente?.ciudad ?? '',
        cupo: String(cliente?.cupo ?? ''),
        plazo_dias: String(cliente?.plazo_dias ?? 15),
    });

    const volver = cliente ? { a: `/clientes/${cliente.id}`, texto: 'Ficha del cliente' } : { a: '/clientes', texto: 'Clientes' };
    const texto = (campo: 'nombre' | 'documento' | 'telefono' | 'ciudad') => ({
        id: campo,
        value: data[campo],
        error: errors[campo],
        onChange: (e: { target: { value: string } }) => setData(campo, e.target.value),
    });
    const sobrecupo = cliente !== null && Number(data.cupo) < cliente.saldo;

    return (
        <Marco titulo={cliente ? 'Editar cliente' : 'Nuevo cliente'}>
            <Titulo volver={volver} detalle={cliente?.nombre}>{cliente ? 'Editar cliente' : 'Nuevo cliente'}</Titulo>

            <form
                noValidate
                className="mt-6 max-w-[760px] rounded-tarjeta border border-linea bg-superficie p-5 md:p-8"
                onSubmit={(e) => {
                    e.preventDefault();
                    if (cliente) put(`/clientes/${cliente.id}`);
                    else post('/clientes');
                }}
            >
                <div className="grid gap-5 md:grid-cols-2">
                    <Campo etiqueta="Nombre" icono="clientes" className="md:col-span-2" autoFocus={!cliente} {...texto('nombre')} />
                    <Campo etiqueta="Documento" icono="documento" ayuda="Cédula o NIT. No se puede repetir." {...texto('documento')} />
                    <Campo etiqueta="Teléfono" icono="telefono" type="tel" {...texto('telefono')} />
                    <Campo etiqueta="Ciudad" icono="lugar" {...texto('ciudad')} />
                    <Campo id="plazo_dias" etiqueta="Plazo en días" icono="calendario" inputMode="numeric" ayuda="Días entre la emisión y el vencimiento." value={data.plazo_dias} error={errors.plazo_dias} onChange={(e) => setData('plazo_dias', soloDigitos(e.target.value))} />
                    <Campo id="cupo" etiqueta="Cupo de crédito" icono="abonar" className="md:col-span-2" inputMode="numeric" ayuda="Lo máximo que puede deber en total. Con 0 no se le fía." value={data.cupo && numero(Number(data.cupo))} error={errors.cupo} onChange={(e) => setData('cupo', soloDigitos(e.target.value))} />
                </div>

                {cliente && data.cupo !== '' && (
                    <p aria-live="polite" className={`mt-5 rounded-campo px-4 py-3 font-medium ${sobrecupo ? 'bg-alerta-fondo text-alerta' : 'bg-activo text-activo-texto'}`}>
                        {sobrecupo
                            ? `Queda en sobrecupo: debe ${pesos(cliente.saldo)}. Puedes guardar, pero no recibirá facturas hasta que abone.`
                            : `Debe ${pesos(cliente.saldo)}. Le quedan ${pesos(Number(data.cupo) - cliente.saldo)} disponibles.`}
                    </p>
                )}

                <div className="mt-7 flex flex-wrap justify-end gap-2.5">
                    {cliente && (
                        <Boton estilo="secundario" icono="encender" className="md:mr-auto" disabled={processing} onClick={() => router.put(`/clientes/${cliente.id}/estado`, { activo: !cliente.activo })}>
                            {cliente.activo ? 'Desactivar cliente' : 'Activar cliente'}
                        </Boton>
                    )}
                    <Enlace estilo="secundario" icono="cerrar" href={volver.a}>Cancelar</Enlace>
                    <Boton type="submit" icono="listo" disabled={processing}>Guardar</Boton>
                </div>
            </form>

            {cliente && <p className="mt-4 max-w-[760px] text-suave">Los clientes no se borran. Al desactivarlo no recibe facturas nuevas, pero puede seguir abonando.</p>}
        </Marco>
    );
}
