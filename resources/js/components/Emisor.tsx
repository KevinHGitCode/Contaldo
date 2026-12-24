import { documento } from '@/lib/formato';
import type { Empresa } from '@/lib/tipos';

/** Quién emite el documento, con los datos que tenía ese día. */
export default function Emisor({ empresa: e }: { empresa: Empresa }) {
    const contacto = [e.direccion, e.ciudad, e.telefono && `Tel. ${e.telefono}`].filter(Boolean).join(' · ');
    return (
        <div>
            <p className="font-semibold">{e.nombre}</p>
            <p className="text-sm text-suave">NIT {documento(e.nit)}</p>
            {contacto && <p className="text-sm text-suave">{contacto}</p>}
        </div>
    );
}
