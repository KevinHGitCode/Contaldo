<?php

namespace App\Http\Controllers;

use App\Models\Abono;
use App\Models\Cliente;
use App\Models\Factura;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PanelController extends Controller
{
    private const DEUDORES = 5;

    /** Resumen del negocio. Sale de conCartera(), igual que la cartera, para que las cifras siempre coincidan. */
    public function __invoke(): Response
    {
        $clientes = Cliente::query()->conCartera()->where('cartera.saldo', '>', 0)->orderByDesc('saldo')->orderBy('nombre')->get();
        $recaudo = Abono::query()->whereNull('anulado_en')
            ->whereBetween('fecha', [today()->startOfMonth()->toDateString(), today()->endOfMonth()->toDateString()])
            ->selectRaw('COALESCE(SUM(valor), 0) AS total, COUNT(*) AS abonos')->toBase()->first();

        return Inertia::render('Panel', [
            'hoy' => Str::ucfirst(today()->isoFormat('dddd, D [de] MMMM [de] YYYY')),
            'total' => $clientes->sum('saldo'),
            'vencido' => $clientes->sum('vencido'),
            'edades' => collect(array_keys(Factura::EDADES))
                ->map(fn (string $edad, int $i) => ['edad' => $edad, 'valor' => $clientes->sum(fn (Cliente $c) => $c->edades[$i])]),
            'recaudo' => ['mes' => today()->isoFormat('MMMM'), 'total' => (int) $recaudo->total, 'abonos' => $recaudo->abonos],
            'deudores' => $clientes->take(self::DEUDORES)->map->only(['id', 'nombre', 'saldo', 'vencido', 'mora'])->values(),
        ]);
    }
}
