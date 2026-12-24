<?php

namespace App\Http\Controllers;

use App\Models\Abono;
use App\Models\Cliente;
use App\Models\Empresa;
use App\Models\Factura;
use App\Support\Formato;
use App\Support\Pdf;
use Illuminate\Http\Response;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response as Pantalla;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Common\Entity\Style\Style;
use OpenSpout\Writer\XLSX\Options;
use OpenSpout\Writer\XLSX\Writer;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

/** La pantalla, el PDF y el Excel salen de datos(), para que siempre digan lo mismo (HU-13). */
class EstadoDeCuentaController extends Controller
{
    private const EDADES = ['al-dia' => 'Al día', '1-30' => '1 a 30 días', '31-60' => '31 a 60 días', 'mas-60' => 'Más de 60'];

    public function show(int $cliente): Pantalla
    {
        return Inertia::render('Clientes/EstadoDeCuenta', $this->datos($cliente));
    }

    public function pdf(int $cliente): Response
    {
        $datos = $this->datos($cliente);

        return Pdf::abrir('pdf.estado-de-cuenta', [...$datos, 'nombres' => self::EDADES], $this->archivo($datos));
    }

    public function excel(int $cliente): BinaryFileResponse
    {
        $datos = $this->datos($cliente);
        ['cliente' => $c, 'empresa' => $empresa] = $datos;

        $negrita = new Style(fontBold: true);
        $titulo = new Style(fontBold: true, fontColor: 'FFFFFF', backgroundColor: '171717');
        $dinero = new Style(format: '"$" #,##0');
        $fecha = new Style(format: 'dd/mm/yyyy');
        // Sin detectar fórmulas: un cliente llamado «=1+1» debe verse tal cual, no ejecutarse.
        $fila = fn (array $valores, array $estilos = []) => Row::fromValuesWithStyles($valores, $estilos, detectFormulas: false);
        $encabezado = fn (array $valores) => Row::fromValuesWithStyle($valores, $titulo, detectFormulas: false);

        $temporal = storage_path('framework/cache'); // la del sistema puede no estar disponible en el servidor
        $ruta = tempnam($temporal, 'xlsx');
        $libro = new Writer(new Options(DEFAULT_COLUMN_WIDTH: 18, tempFolder: $temporal));
        $libro->openToFile($ruta);
        $libro->getCurrentSheet()->setName('Facturas');
        $libro->addRows([
            $fila([$empresa['nombre'], 'NIT '.Formato::documento($empresa['nit'])], [$negrita]),
            $fila(['Estado de cuenta', 'Documento sin validez fiscal'], [$negrita]),
            $fila(['Cliente', $c['nombre']], [$negrita]),
            $fila(['NIT o C.C.', Formato::documento($c['documento'])], [$negrita]),
            $fila(['Fecha de corte', today()], [$negrita, $fecha]),
            $fila([]),
            $encabezado([...array_values(self::EDADES), 'Vencido', 'Total que debe']),
            $fila([...array_column($datos['edades'], 'valor'), $datos['vencido'], $datos['total']], array_fill(0, 6, $dinero)),
            $fila([]),
            $encabezado(['Factura', 'Emitida', 'Vence', 'Días de mora', 'Total', 'Abonado', 'Saldo']),
            ...array_map(fn (array $f) => $fila(
                [$f['numero'], today()->parse($f['emitida']), today()->parse($f['vence']), $f['mora'], $f['total'], $f['total'] - $f['saldo'], $f['saldo']],
                [1 => $fecha, 2 => $fecha, 4 => $dinero, 5 => $dinero, 6 => $dinero],
            ), $datos['facturas']),
        ]);

        $libro->addNewSheetAndMakeItCurrent()->setName('Abonos');
        $libro->addRow($encabezado(['Abono', 'Fecha', 'Factura', 'Medio', 'Valor']));
        $libro->addRows(array_map(fn (array $a) => $fila(
            [$a['numero'], today()->parse($a['fecha']), $a['factura'], ucfirst($a['medio']), $a['valor']],
            [1 => $fecha, 4 => $dinero],
        ), array_merge(...array_column($datos['facturas'], 'abonos'))));
        $libro->close();

        return response()->download($ruta, $this->archivo($datos).'.xlsx', ['Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'])->deleteFileAfterSend();
    }

    /** Facturas con saldo, la más vieja primero, con sus abonos vigentes. El corte es siempre hoy. */
    private function datos(int $cliente): array
    {
        $cliente = Cliente::query()->conCartera()->findOrFail($cliente);

        return [
            'corte' => today()->toDateString(),
            'empresa' => Empresa::actual()->datos(),
            'cliente' => $cliente->only(['id', 'nombre', 'documento', 'telefono', 'ciudad']),
            'total' => $cliente->saldo,
            'vencido' => $cliente->vencido,
            'edades' => array_map(fn (string $edad, int $valor) => compact('edad', 'valor'), array_keys(self::EDADES), $cliente->edades),
            'facturas' => $cliente->facturas()->conSaldo()
                ->with(['abonos' => fn ($q) => $q->whereNull('anulado_en')->orderBy('fecha')->orderBy('id'), 'abonos.user'])
                ->orderBy('fecha_vencimiento')->orderBy('id')->get()->where('saldo', '>', 0)
                ->map(fn (Factura $f) => [
                    ...$f->resumen(),
                    'abonos' => $f->abonos->map(fn (Abono $a) => [...$a->resumen(), 'factura' => $f->numero])->all(),
                ])->values()->all(),
        ];
    }

    private function archivo(array $datos): string
    {
        return Str::slug("estado de cuenta {$datos['cliente']['nombre']} {$datos['corte']}");
    }
}
