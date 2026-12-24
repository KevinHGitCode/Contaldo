import { useForm } from '@inertiajs/react';
import Marco from '@/components/Marco';
import { Boton, Campo, Titulo } from '@/components/ui';
import { documento } from '@/lib/formato';
import type { Empresa as Datos } from '@/lib/tipos';

export default function Empresa({ empresa }: { empresa: Datos }) {
    const { data, setData, put, processing, errors } = useForm({
        nombre: empresa.nombre,
        nit: documento(empresa.nit),
        direccion: empresa.direccion ?? '',
        ciudad: empresa.ciudad ?? '',
        telefono: empresa.telefono ?? '',
    });
    const texto = (campo: keyof typeof data) => ({
        id: campo,
        value: data[campo],
        error: errors[campo],
        onChange: (e: { target: { value: string } }) => setData(campo, e.target.value),
    });

    return (
        <Marco titulo="Mi empresa">
            <Titulo detalle="Aparece en las facturas, los comprobantes y los recordatorios.">Mi empresa</Titulo>
            <form
                noValidate
                className="mt-6 max-w-[760px] rounded-tarjeta border border-linea bg-superficie p-5 md:p-8"
                onSubmit={(e) => {
                    e.preventDefault();
                    put('/empresa');
                }}
            >
                <div className="grid gap-5 md:grid-cols-2">
                    <Campo etiqueta="Nombre" icono="empresa" className="md:col-span-2" {...texto('nombre')} />
                    <Campo etiqueta="NIT" icono="documento" ayuda="Con su dígito al final." {...texto('nit')} />
                    <Campo etiqueta="Teléfono" icono="telefono" type="tel" {...texto('telefono')} />
                    <Campo etiqueta="Dirección" icono="lugar" {...texto('direccion')} />
                    <Campo etiqueta="Ciudad" icono="lugar" {...texto('ciudad')} />
                </div>
                <div className="mt-7 flex justify-end">
                    <Boton type="submit" icono="listo" disabled={processing}>Guardar</Boton>
                </div>
            </form>
            <p className="mt-4 max-w-[760px] text-suave">Las facturas ya emitidas conservan los datos que tenían. El cambio se ve en las próximas.</p>
        </Marco>
    );
}
