import { createInertiaApp } from '@inertiajs/react';
import type { ComponentType } from 'react';

const paginas = import.meta.glob<{ default: ComponentType }>('./pages/**/*.tsx', { eager: true });

createInertiaApp({
    title: (titulo) => (titulo ? `${titulo} · Contaldo` : 'Contaldo'),
    resolve: (nombre) => paginas[`./pages/${nombre}.tsx`],
    progress: { color: '#0098f2' },
});
