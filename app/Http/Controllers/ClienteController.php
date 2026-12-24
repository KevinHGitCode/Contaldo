<?php

namespace App\Http\Controllers;

use App\Http\Requests\ClienteRequest;
use App\Models\Abono;
use App\Models\Cliente;
use App\Models\Factura;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ClienteController extends Controller
{
    public function index(): Response
    {
        // shortcut: envía todos y filtra en el navegador; paginar en el servidor si pasan de unos cientos.
        return Inertia::render('Clientes/Index', [
            'clientes' => Cliente::query()->conCartera()->orderBy('nombre')->get()->map($this->datos(...)),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Clientes/Formulario', ['cliente' => null]);
    }

    public function store(ClienteRequest $request): RedirectResponse
    {
        $cliente = Cliente::create($request->validated());

        return to_route('clientes.show', $cliente)->with('aviso', 'Cliente creado.');
    }

    public function show(int $cliente): Response
    {
        $cliente = Cliente::query()->conCartera()->findOrFail($cliente);

        return Inertia::render('Clientes/Ficha', [
            'cliente' => $this->datos($cliente),
            'recordatorio' => $this->recordatorio($cliente),
            'facturas' => $cliente->facturas()->conSaldo()->latest('facturas.id')->get()->map(fn (Factura $f) => $f->resumen()),
            'abonos' => $cliente->abonos()->with(['user', 'factura'])->latest('abonos.id')->get()->map(fn (Abono $a) => [...$a->resumen(), 'factura' => $a->factura->numero]),
        ]);
    }

    public function edit(int $cliente): Response
    {
        return Inertia::render('Clientes/Formulario', [
            'cliente' => $this->datos(Cliente::query()->conCartera()->findOrFail($cliente)),
        ]);
    }

    public function update(ClienteRequest $request, Cliente $cliente): RedirectResponse
    {
        $cliente->update($request->validated());

        return to_route('clientes.show', $cliente)->with('aviso', 'Cambios guardados.');
    }

    /** Un cliente no se borra: se activa o desactiva (RN-19). */
    public function estado(Request $request, Cliente $cliente): RedirectResponse
    {
        $cliente->update($request->validate(['activo' => ['required', 'boolean']]));

        return to_route('clientes.show', $cliente)
            ->with('aviso', $cliente->activo ? 'Cliente activado.' : 'Cliente desactivado.');
    }

    /** El enlace apunta solo al número de prueba (RN-21); sin él, el mensaje se puede leer pero no abrir. */
    private function recordatorio(Cliente $cliente): ?array
    {
        $mensaje = $cliente->recordatorio();
        $numero = config('app.whatsapp_prueba');

        return $mensaje ? [
            'mensaje' => $mensaje,
            'enlace' => $numero ? "https://wa.me/{$numero}?text=".rawurlencode($mensaje) : null,
        ] : null;
    }

    private function datos(Cliente $cliente): array
    {
        return $cliente->only(['id', 'nombre', 'documento', 'telefono', 'ciudad', 'cupo', 'plazo_dias', 'activo', 'saldo', 'vencido', 'mora', 'disponible']);
    }
}
