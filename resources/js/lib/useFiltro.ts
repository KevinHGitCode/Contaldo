import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';

/** Filtro y búsqueda de una lista. Viven en la dirección, para encontrarlos igual al volver o recargar. */
export function useFiltro(opciones: string[]) {
    const [ruta, consulta] = usePage().url.split('?');
    const [estado, setEstado] = useState(() => {
        const q = new URLSearchParams(consulta);
        return { filtro: opciones.find((o) => o === q.get('filtro')) ?? opciones[0], busca: q.get('busca') ?? '' };
    });

    const cambiar = (cambio: Partial<typeof estado>) => {
        const nuevo = { ...estado, ...cambio };
        const q = new URLSearchParams();
        if (nuevo.filtro !== opciones[0]) q.set('filtro', nuevo.filtro);
        if (nuevo.busca) q.set('busca', nuevo.busca);
        setEstado(nuevo);
        router.replace({ url: ruta + (q.size ? `?${q}` : ''), preserveState: true, preserveScroll: true });
    };

    return { opciones, ...estado, onFiltro: (filtro: string) => cambiar({ filtro }), onBusca: (busca: string) => cambiar({ busca }) };
}
