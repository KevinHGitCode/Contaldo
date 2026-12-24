// Camino recorrido en la app, para que "volver" lleve a donde uno estaba (con sus filtros) y no siempre a la lista.
type Paso = { a: string; texto: string };

const CLAVE = 'rastro';
const ruta = (url: string) => url.split('?')[0];

// Quien abre una dirección a mano empieza de cero; recargar o retroceder conserva el camino.
if ((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'navigate') sessionStorage.removeItem(CLAVE);

const leer = (): Paso[] => JSON.parse(sessionStorage.getItem(CLAVE) ?? '[]');

/** Lo que va antes de `url` en el camino, o undefined si se llegó directo. */
export function anterior(url: string): Paso | undefined {
    const pasos = leer();
    const i = pasos.findIndex((p) => ruta(p.a) === ruta(url));
    return pasos.at(i === -1 ? -1 : i - 1 >= 0 ? i - 1 : pasos.length);
}

/** Una lista del menú empieza el camino. Volver a una página ya visitada lo recorta, así no hay vueltas en círculo. */
export function anotar(url: string, texto: string, esLista: boolean) {
    if (/\/(crear|editar)$/.test(ruta(url))) return; // a un formulario no se vuelve
    const pasos = esLista ? [] : leer();
    const i = pasos.findIndex((p) => ruta(p.a) === ruta(url));
    sessionStorage.setItem(CLAVE, JSON.stringify([...(i === -1 ? pasos : pasos.slice(0, i)), { a: url, texto }]));
}
