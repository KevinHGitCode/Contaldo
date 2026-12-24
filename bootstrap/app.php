<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\Proteccion;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(prepend: [Proteccion::class], append: [HandleInertiaRequests::class]);
        $middleware->redirectUsersTo('/inicio');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->respond(function (Response $response, Throwable $e, Request $request) {
            if ($response->getStatusCode() === 419) {
                return back()->with('aviso', 'La página estuvo abierta mucho tiempo. Intenta de nuevo.');
            }

            // En desarrollo, el 500 conserva el detalle de Laravel.
            $propias = config('app.debug') ? [400, 403, 404, 429] : [400, 403, 404, 429, 500];

            if (in_array($response->getStatusCode(), $propias, true) && ! $request->expectsJson()) {
                return Inertia::render('Error', ['codigo' => $response->getStatusCode()])
                    ->toResponse($request)
                    ->setStatusCode($response->getStatusCode());
            }

            return $response;
        });
    })->create();
