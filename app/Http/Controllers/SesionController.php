<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class SesionController extends Controller
{
    private const INTENTOS = 5;

    public function create(): Response
    {
        return Inertia::render('Ingreso', ['demo' => config('app.demo')]);
    }

    public function store(Request $request): RedirectResponse
    {
        $credenciales = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        $llave = Str::lower($credenciales['email']).'|'.$request->ip();

        if (RateLimiter::tooManyAttempts($llave, self::INTENTOS)) {
            throw ValidationException::withMessages([
                'email' => __('auth.throttle', ['seconds' => RateLimiter::availableIn($llave)]),
            ]);
        }

        if (! Auth::attempt([...$credenciales, 'activo' => true])) {
            RateLimiter::hit($llave);

            throw ValidationException::withMessages(['email' => __('auth.failed')]);
        }

        RateLimiter::clear($llave);

        return $this->entrar($request);
    }

    /** Acceso de un clic para quien visita la demo. Solo existe con DEMO=true. */
    public function demo(Request $request): RedirectResponse
    {
        abort_unless(config('app.demo'), 404);

        $datos = $request->validate(['rol' => ['required', 'in:admin,cobrador']]);

        Auth::login(User::where('rol', $datos['rol'])->where('activo', true)->oldest('id')->firstOrFail());

        return $this->entrar($request);
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return to_route('login');
    }

    private function entrar(Request $request): RedirectResponse
    {
        $request->session()->regenerate();

        return redirect()->intended(route('inicio'));
    }
}
