<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Factura;
use Inertia\Inertia;
use Inertia\Response;

class CarteraController extends Controller
{
    /** Quién debe, repartido por edades. Los más atrasados van primero. */
    public function __invoke(): Response
    {
        // La más vieja con saldo de cada cliente: es la que se cobra primero.
        $primeras = Factura::query()->fromSub(Factura::query()->conSaldo(), 'facturas')
            ->where('saldo', '>', 0)->orderByDesc('fecha_vencimiento')->orderByDesc('id')->pluck('id', 'cliente_id');

        return Inertia::render('Cartera/Index', [
            'hoy' => today()->toDateString(),
            'edades' => array_keys(Factura::EDADES),
            'clientes' => Cliente::query()->conCartera()->where('cartera.saldo', '>', 0)
                ->orderByDesc('mora')->orderByDesc('vencido')->orderBy('nombre')->get()
                ->map(fn (Cliente $c) => [
                    ...$c->only(['id', 'nombre', 'saldo', 'vencido', 'mora', 'edades']),
                    'factura' => $primeras[$c->id],
                ]),
        ]);
    }
}
