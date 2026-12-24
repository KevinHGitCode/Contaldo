import { useRef, useState } from 'react';
import Ventana from '@/components/Ventana';
import { Boton, EnlaceExterno } from '@/components/ui';

/** Muestra el documento dentro de la aplicación y lo manda a imprimir. */
export default function Imprimir({ titulo, url, estilo }: { titulo: string; url: string; estilo?: 'primario' | 'secundario' }) {
    const [abierta, setAbierta] = useState(false);
    const [lista, setLista] = useState(false);
    const hoja = useRef<HTMLIFrameElement>(null);
    const cerrar = () => { setAbierta(false); setLista(false); };

    const imprimir = () => {
        try {
            hoja.current!.contentWindow!.focus();
            hoja.current!.contentWindow!.print();
        } catch {
            window.open(url); // Firefox no deja imprimir su visor desde la página
        }
    };

    return (
        <>
            <Boton estilo={estilo} icono="imprimir" onClick={() => setAbierta(true)}>Imprimir</Boton>
            {abierta && (
                <Ventana titulo={titulo} ancha onCerrar={cerrar}>
                    {/* Chrome en Android, por ejemplo, no puede mostrar un PDF dentro de una página. */}
                    {navigator.pdfViewerEnabled ? (
                        <>
                            <iframe ref={hoja} src={`${url}#toolbar=0&navpanes=0&view=FitH`} title={titulo} onLoad={() => setLista(true)} className="h-[calc(100dvh-220px)] w-full rounded-campo border border-linea bg-linea" />
                            <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                                <Boton estilo="secundario" icono="cerrar" onClick={cerrar}>Cerrar</Boton>
                                <Boton icono="imprimir" disabled={!lista} onClick={imprimir}>Imprimir</Boton>
                            </div>
                        </>
                    ) : (
                        <>
                            <p className="text-suave">Este navegador no muestra documentos aquí. Ábrelo aparte para imprimirlo o compartirlo.</p>
                            <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                                <Boton estilo="secundario" icono="cerrar" onClick={cerrar}>Cerrar</Boton>
                                <EnlaceExterno icono="imprimir" href={url} onClick={cerrar} data-foco>Abrir documento</EnlaceExterno>
                            </div>
                        </>
                    )}
                </Ventana>
            )}
        </>
    );
}
