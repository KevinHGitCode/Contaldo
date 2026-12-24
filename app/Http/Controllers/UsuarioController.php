<?php

namespace App\Http\Controllers;

use App\Http\Requests\UsuarioRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UsuarioController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Usuarios', [
            'usuarios' => User::orderBy('name')->get()->map(fn (User $u) => [
                ...$u->only(['id', 'name', 'email', 'rol', 'activo']),
                'propio' => $u->is($request->user()),
            ]),
        ]);
    }

    public function store(UsuarioRequest $request): RedirectResponse
    {
        User::create($request->validated());

        return to_route('usuarios.index')->with('aviso', 'Usuario creado.');
    }

    public function update(UsuarioRequest $request, User $usuario): RedirectResponse
    {
        $datos = $request->validated();
        $usuario->update(filled($datos['password'] ?? null) ? $datos : Arr::except($datos, 'password'));

        return to_route('usuarios.index')->with('aviso', 'Cambios guardados.');
    }

    /** Un usuario no se borra: sus facturas y abonos llevan su nombre (RN-24). */
    public function estado(Request $request, User $usuario): RedirectResponse
    {
        if ($usuario->is($request->user())) {
            throw ValidationException::withMessages(['activo' => 'No puedes desactivar tu propia cuenta.']);
        }

        $usuario->update($request->validate(['activo' => ['required', 'boolean']]));

        return to_route('usuarios.index')->with('aviso', $usuario->activo ? 'Usuario activado.' : 'Usuario desactivado.');
    }
}
