import { Link } from '@inertiajs/react';
import { dias, pesos } from '@/lib/formato';
import { EDADES, type Edad } from '@/lib/tipos';

export const enlace = 'underline decoration-campo underline-offset-4 hover:decoration-tinta';

export const Mora = ({ mora }: { mora: number }) => <span className={`block text-sm font-normal ${mora > 30 ? 'text-error' : 'text-suave'}`}>{mora ? `${dias(mora)} de mora` : 'Al día'}</span>;

export const Muestra = ({ edad }: { edad: Edad }) => <span aria-hidden className="inline-block size-2.5 flex-none rounded-[3px]" style={{ background: EDADES[edad].color }} />;

/** Lleva a las facturas que forman ese valor. */
export const Valor = ({ valor, edad, cliente }: { valor: number; edad: Edad; cliente?: { id: number; nombre: string } }) =>
    valor === 0 ? (
        <span className="text-suave">–</span>
    ) : (
        <Link href={`/facturas?edad=${edad}${cliente ? `&cliente=${cliente.id}` : ''}`} aria-label={`${pesos(valor)}, ${EDADES[edad].texto}${cliente ? `, ${cliente.nombre}` : ''}. Ver facturas`} className={enlace}>
            {pesos(valor)}
        </Link>
    );
