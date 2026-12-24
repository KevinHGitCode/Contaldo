<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProductoRequest;
use App\Models\Producto;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ProductoController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Productos/Index', [
            'productos' => Producto::select(['id', 'codigo', 'nombre', 'unidad', 'precio', 'activo'])
                ->withExists('lineas as en_uso')->orderBy('nombre')->get(),
            'unidades' => Producto::UNIDADES,
        ]);
    }

    public function store(ProductoRequest $request): RedirectResponse
    {
        Producto::create($request->validated());

        return to_route('productos.index')->with('aviso', 'Producto creado.');
    }

    public function update(ProductoRequest $request, Producto $producto): RedirectResponse
    {
        $producto->update($request->validated());

        return to_route('productos.index')->with('aviso', 'Cambios guardados.');
    }

    /** Solo se borra lo que nunca se facturó (RN-19). La llave foránea lo respalda si alguien factura a la vez. */
    public function destroy(Producto $producto): RedirectResponse
    {
        if ($producto->lineas()->exists()) {
            throw ValidationException::withMessages(['borrar' => 'Ya está en una factura: desactívalo.']);
        }

        $producto->delete();

        return to_route('productos.index')->with('aviso', 'Producto borrado.');
    }

    public function estado(Request $request, Producto $producto): RedirectResponse
    {
        $producto->update($request->validate(['activo' => ['required', 'boolean']]));

        return to_route('productos.index')
            ->with('aviso', $producto->activo ? 'Producto activado.' : 'Producto desactivado.');
    }
}
