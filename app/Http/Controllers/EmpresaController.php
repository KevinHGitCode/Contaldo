<?php

namespace App\Http\Controllers;

use App\Models\Empresa;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmpresaController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('Empresa', ['empresa' => Empresa::actual()->datos()]);
    }

    /** Solo afecta lo que venga después: cada factura guarda los datos con los que se emitió (RN-23). */
    public function update(Request $request): RedirectResponse
    {
        if (is_string($request->nit)) {
            $request->merge(['nit' => preg_replace('/[.\s]/', '', $request->nit)]);
        }

        Empresa::actual()->update($request->validate([
            'nombre' => ['required', 'string', 'max:120'],
            'nit' => ['required', 'string', 'regex:/^\d{5,12}(-\d)?$/'],
            'direccion' => ['nullable', 'string', 'max:120'],
            'ciudad' => ['nullable', 'string', 'max:60'],
            'telefono' => ['nullable', 'string', 'max:20'],
        ], ['nit.regex' => 'Escribe el NIT con su dígito al final: 900555300-1.']));

        return to_route('empresa.edit')->with('aviso', 'Datos de la empresa guardados.');
    }
}
