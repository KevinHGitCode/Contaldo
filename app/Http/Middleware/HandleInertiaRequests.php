<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'usuario' => $user ? ['nombre' => $user->name, 'correo' => $user->email, 'admin' => $user->esAdmin()] : null,
            'demo' => config('app.demo'),
            'aviso' => fn () => $request->session()->get('aviso'),
        ];
    }
}
