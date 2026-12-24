import { createInertiaApp } from '@inertiajs/react';
import type { ComponentType } from 'react';

const paginas = import.meta.glob<{ default: ComponentType }>('./pages/**/*.tsx', { eager: true });

createInertiaApp({
    title: (titulo) => (titulo ? `${titulo} · Contaldo` : 'Contaldo'),
    resolve: (nombre) => paginas[`./pages/${nombre}.tsx`],
    progress: { color: '#0098f2' },
    // Fundido al cambiar de pantalla; filtrar o buscar en la misma no lo lleva. Sin soporte, el cambio es inmediato.
    defaults: { visitOptions: (href) => ({ viewTransition: new URL(href, location.href).pathname !== location.pathname }) },
});

// El nombre del cliente o el número de factura que se toca viaja hasta el título de su detalle (ver Titulo).
let viajero: HTMLElement | null = null;
document.addEventListener('click', (e) => {
    const enlace = e.target instanceof Element ? e.target.closest('a') : null;
    if (!enlace || !/^\/(clientes|facturas)\/\d+$/.test(enlace.getAttribute('href') ?? '')) return;
    if (viajero) viajero.style.viewTransitionName = '';
    document.querySelectorAll('h1').forEach((h1) => (h1.style.viewTransitionName = 'none')); // dos con el mismo nombre anulan el fundido
    viajero = enlace.querySelector<HTMLElement>('.font-medium, .font-semibold') ?? enlace;
    viajero.style.viewTransitionName = 'registro';
}, true);
