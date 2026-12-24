<?php

namespace App\Http\Controllers;

use App\Actions\EmitirFactura;
use App\Http\Requests\FacturaRequest;
use App\Models\Abono;
use App\Models\Cliente;
use App\Models\Factura;
use App\Models\FacturaLinea;
use App\Models\Producto;
use App\Support\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as Documento;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class FacturaController extends Controller
{
    public function index(Request $request): Response
    {
        // Quien escribe la dirección a mano puede mandar una lista (?busca[]=x): se ignora.
        [$estado, $busca, $nombreEdad] = array_map(fn (string $k) => is_string($v = $request->query($k)) ? $v : '', ['estado', 'busca', 'edad']);
        $edad = Factura::EDADES[$nombreEdad] ?? null;
        $cliente = Cliente::find($request->integer('cliente'), ['id', 'nombre']);

        // La subconsulta permite filtrar por el saldo, que no es una columna.
        $facturas = Factura::query()
            ->fromSub(Factura::query()->conSaldo(), 'facturas')
            ->with('cliente')
            ->when($cliente, fn ($q) => $q->where('cliente_id', $cliente->id))
            ->when($edad, fn ($q) => $q->where('saldo', '>', 0)->whereRaw('DATEDIFF(?, fecha_vencimiento) BETWEEN ? AND ?', [today()->toDateString(), ...$edad]))
            ->when($busca !== '', fn ($q) => preg_match('/^(?:fc-?)?(\d+)$/i', $busca, $m)
                ? $q->where('id', (int) $m[1])
                : $q->whereHas('cliente', fn ($c) => $c->where('nombre', 'like', '%'.addcslashes($busca, '%_\\').'%')));

        match ($estado) {
            'vencida' => $facturas->where('saldo', '>', 0)->where('fecha_vencimiento', '<', today()->toDateString()),
            'pendiente' => $facturas->whereNull('anulada_en')->whereColumn('saldo', 'total'),
            'parcial' => $facturas->where('saldo', '>', 0)->whereColumn('saldo', '<', 'total'),
            'pagada' => $facturas->whereNull('anulada_en')->where('saldo', 0),
            'anulada' => $facturas->whereNotNull('anulada_en'),
            default => null,
        };

        return Inertia::render('Facturas/Index', [
            'facturas' => $facturas->latest('id')->paginate(25)->withQueryString()->through(fn (Factura $f) => [
                ...$f->resumen(),
                'cliente' => $f->cliente->nombre,
            ]),
            'estado' => $estado,
            'busca' => $busca,
            'edad' => $edad ? $nombreEdad : null,
            'cliente' => $cliente,
        ]);
    }

    public function create(Request $request): Response
    {
        return Inertia::render('Facturas/Crear', [
            'clientes' => Cliente::query()->conCartera()->where('activo', true)->orderBy('nombre')->get()
                ->map(fn (Cliente $c) => $c->only(['id', 'nombre', 'documento', 'plazo_dias', 'disponible', 'vencido', 'mora'])),
            'productos' => Producto::where('activo', true)->orderBy('nombre')->get(['id', 'codigo', 'nombre', 'precio']),
            'hoy' => today()->toDateString(),
            'cliente' => $request->integer('cliente') ?: null,
        ]);
    }

    public function store(FacturaRequest $request, EmitirFactura $emitir): RedirectResponse
    {
        $factura = $emitir($request->validated(), $request->user());

        return to_route('facturas.show', $factura)->with('aviso', "Factura {$factura->numero} emitida.");
    }

    public function show(int $factura): Response
    {
        $factura = Factura::query()->conSaldo()->with(['cliente', 'user', 'anuladaPor', 'lineas', 'abonos.user'])->findOrFail($factura);

        return Inertia::render('Facturas/Detalle', [
            'factura' => [
                ...$factura->resumen(),
                'cliente' => $factura->cliente->only(['id', 'nombre']),
                'emite' => $factura->user->name,
                'emisor' => $factura->emisor,
                'anulacion' => $factura->anulada_en ? [
                    'fecha' => $factura->anulada_en->toDateString(),
                    'quien' => $factura->anuladaPor->name,
                    'motivo' => $factura->motivo_anulacion,
                ] : null,
                'lineas' => $factura->lineas->map(fn (FacturaLinea $l) => $l->only(['id', 'descripcion', 'precio_unitario', 'cantidad'])),
                'abonos' => $factura->abonos->sortByDesc('id')->values()->map(fn (Abono $a) => $a->resumen()),
            ],
        ]);
    }

    public function pdf(int $factura): Documento
    {
        $factura = Factura::query()->conSaldo()->with(['user', 'lineas'])->findOrFail($factura);

        return Pdf::abrir('pdf.factura', [
            'f' => $factura,
            'plazo' => (int) $factura->fecha_emision->diffInDays($factura->fecha_vencimiento),
        ], $factura->numero);
    }

    /** Una factura no se borra ni se edita: se anula con motivo, y no se deshace (RN-10, RN-16). */
    public function anular(Request $request, int $factura): RedirectResponse
    {
        $datos = $request->validate(['motivo' => ['required', 'string', 'min:5', 'max:255']]);

        DB::transaction(function () use ($datos, $request, $factura) {
            $factura = Factura::query()->lockForUpdate()->findOrFail($factura);

            if ($factura->anulada_en !== null) {
                throw ValidationException::withMessages(['motivo' => 'Esta factura ya estaba anulada.']);
            }

            if ($factura->abonos()->whereNull('anulado_en')->exists()) {
                throw ValidationException::withMessages(['motivo' => 'Tiene abonos vigentes. Anúlalos primero.']);
            }

            $factura->update([
                'anulada_en' => now(),
                'anulada_por' => $request->user()->id,
                'motivo_anulacion' => $datos['motivo'],
            ]);
        });

        return to_route('facturas.show', $factura)->with('aviso', 'Factura anulada.');
    }
}
