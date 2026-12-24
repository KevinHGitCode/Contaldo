import Ventana from '@/components/Ventana';
import { Boton, EnlaceExterno } from '@/components/ui';

/** Muestra el mensaje antes de abrir WhatsApp. Enviarlo lo hace la persona. */
export default function Recordatorio({ mensaje, enlace, cerrar }: { mensaje: string; enlace: string | null; cerrar: () => void }) {
    return (
        <Ventana titulo="Recordar por WhatsApp" onCerrar={cerrar}>
            <p className="max-h-[50dvh] overflow-y-auto rounded-tarjeta rounded-tl-none bg-activo px-4 py-3 whitespace-pre-line wrap-anywhere tabular-nums">{mensaje}</p>
            <p className="mt-3 text-sm text-suave">
                {enlace ? 'Es una demo: se abre hacia un número de prueba, no al del cliente. El mensaje lo envías tú.' : 'Falta el número de prueba. Escríbelo en WHATSAPP_PRUEBA, dentro del archivo .env.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                <Boton estilo="secundario" icono="cerrar" onClick={cerrar} data-foco={enlace ? undefined : true}>Cancelar</Boton>
                {enlace ? <EnlaceExterno href={enlace} icono="mensaje" onClick={cerrar} data-foco>Abrir WhatsApp</EnlaceExterno> : <Boton icono="mensaje" disabled>Abrir WhatsApp</Boton>}
            </div>
        </Ventana>
    );
}
