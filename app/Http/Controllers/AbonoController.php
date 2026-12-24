<?php

namespace App\Http\Controllers;

use App\Actions\RegistrarAbono;
use App\Models\Abono;
use App\Models\Factura;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AbonoController extends Controller
{
    public function create(int $factura): Response|RedirectResponse
    {
        $factura = Factura::query()->conSaldo()->with('cliente')->findOrFail($factura);

        if ($factura->saldo === 0) {
            return to_route('facturas.show', $factura)->with('aviso', 'Esta factura no tiene saldo por cobrar.');
        }

        return Inertia::render('Abonos/Crear', [
            'factura' => [...$factura->resumen(), 'cliente' => $factura->cliente->nombre],
            'hoy' => today()->toDateString(),
            'clave' => Str::uuid()->toString(),
        ]);
    }

    public function store(Request $request, Factura $factura, RegistrarAbono $registrar): RedirectResponse
    {
        $datos = $request->validate([
            'valor' => ['required', 'integer', 'min:1', 'max:999999999999'],
            'fecha' => ['required', 'date_format:Y-m-d', 'after_or_equal:'.$factura->fecha_emision->toDateString(), 'before_or_equal:'.today()->toDateString()],
            'medio' => ['required', Rule::in(Abono::MEDIOS)],
            'clave' => ['required', 'uuid'],
        ], [
            'valor.min' => 'Escribe un valor mayor que cero.',
            'fecha.after_or_equal' => 'No puede ser anterior a la factura, que es del '.$factura->fecha_emision->format('d/m/Y').'.',
            'fecha.before_or_equal' => 'No puede ser una fecha futura.',
            'medio.in' => 'Elige un medio de la lista.',
        ]);

        $abono = $registrar($factura->id, $datos, $request->user());

        return to_route('abonos.show', $abono)->with('aviso', "Abono {$abono->numero} registrado.");
    }

    public function show(Abono $abono): Response
    {
        $abono->load(['user', 'anuladoPor']);
        $factura = Factura::query()->conSaldo()->with('cliente')->findOrFail($abono->factura_id);

        return Inertia::render('Abonos/Comprobante', [
            'abono' => [
                ...$abono->resumen(),
                'anulacion' => $abono->anulado_en ? [
                    'fecha' => $abono->anulado_en->toDateString(),
                    'quien' => $abono->anuladoPor->name,
                    'motivo' => $abono->motivo_anulacion,
                ] : null,
            ],
            'factura' => $factura->resumen(),
            'emisor' => $factura->emisor,
            'cliente' => $factura->cliente->only(['id', 'nombre']),
        ]);
    }

    /** No se borra ni se deshace. El valor vuelve al saldo, aunque deje al cliente en sobrecupo (RN-16, RN-18). */
    public function anular(Request $request, int $abono): RedirectResponse
    {
        $datos = $request->validate(['motivo' => ['required', 'string', 'min:5', 'max:255']]);

        DB::transaction(function () use ($datos, $request, $abono) {
            $abono = Abono::query()->lockForUpdate()->findOrFail($abono);

            if ($abono->anulado_en !== null) {
                throw ValidationException::withMessages(['motivo' => 'Este abono ya estaba anulado.']);
            }

            $abono->update([
                'anulado_en' => now(),
                'anulado_por' => $request->user()->id,
                'motivo_anulacion' => $datos['motivo'],
            ]);
        });

        return to_route('abonos.show', $abono)->with('aviso', 'Abono anulado.');
    }
}
