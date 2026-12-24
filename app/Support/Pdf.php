<?php

namespace App\Support;

use Dompdf\Dompdf;
use Illuminate\Http\Response;

class Pdf
{
    /** Abre el documento en el navegador, tamaño carta, listo para imprimir o guardar. */
    public static function abrir(string $vista, array $datos, string $archivo): Response
    {
        $temporal = storage_path('framework/cache');
        $pdf = new Dompdf(['defaultPaperSize' => 'letter', 'fontCache' => $temporal, 'tempDir' => $temporal]);
        $pdf->loadHtml(view($vista, $datos)->render(), 'UTF-8');
        $pdf->render();
        $pdf->getCanvas()->page_script(function (int $pagina, int $paginas, $hoja, $letras) {
            $hoja->set_opacity(1); // el sello de anulada deja la hoja translúcida
            $hoja->text(540, 760, "Página {$pagina} de {$paginas}", $letras->getFont('Helvetica'), 6, [.37, .37, .37]);
        });

        return response($pdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => "inline; filename=\"{$archivo}.pdf\"",
        ]);
    }
}
