import { useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';
import Ventana from '@/components/Ventana';
import { AreaTexto, Boton } from '@/components/ui';

type Props = { que: 'factura' | 'abono'; numero: string; url: string; ejemplo: string; cerrar: () => void; children: ReactNode };

/** Pide el motivo y anula. Sirve igual para facturas y abonos. */
export default function Anular({ que, numero, url, ejemplo, cerrar, children }: Props) {
    const { data, setData, post, processing, errors } = useForm({ motivo: '' });

    return (
        <Ventana titulo={`¿Anular ${numero}?`} onCerrar={cerrar}>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    post(url, { onSuccess: cerrar });
                }}
            >
                <p className="mb-5 text-suave">{children}</p>
                <AreaTexto id="motivo" etiqueta="Motivo" icono="editar" rows={3} maxLength={255} placeholder={`Por ejemplo: ${ejemplo}`} value={data.motivo} error={errors.motivo} ayuda="Queda registrado con tu nombre y la fecha. No se puede deshacer." onChange={(e) => setData('motivo', e.target.value)} />
                <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                    <Boton estilo="secundario" icono="cerrar" onClick={cerrar}>Cancelar</Boton>
                    <Boton type="submit" estilo="peligro" icono="anular" disabled={processing}>Anular {que}</Boton>
                </div>
            </form>
        </Ventana>
    );
}
