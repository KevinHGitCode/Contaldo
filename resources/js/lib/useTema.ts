import { useEffect, useState } from 'react';

const DISPOSITIVO = matchMedia('(prefers-color-scheme: dark)');
const raiz = document.documentElement;
const esOscuro = () => (raiz.dataset.tema ? raiz.dataset.tema === 'oscuro' : DISPOSITIVO.matches);

/** Sigue al dispositivo hasta que la persona elige. app.blade.php aplica lo elegido antes de pintar la página. */
export function useTema() {
    const [oscuro, setOscuro] = useState(esOscuro);

    useEffect(() => {
        const revisar = () => setOscuro(esOscuro());
        DISPOSITIVO.addEventListener('change', revisar);
        return () => DISPOSITIVO.removeEventListener('change', revisar);
    }, []);

    const cambiar = () => {
        raiz.dataset.tema = oscuro ? 'claro' : 'oscuro';
        localStorage.setItem('tema', raiz.dataset.tema);
        setOscuro(!oscuro);
    };

    return { icono: oscuro ? 'sol' : 'luna', texto: oscuro ? 'Modo claro' : 'Modo oscuro', cambiar } as const;
}
