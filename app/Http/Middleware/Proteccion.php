<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

/** Rechaza texto dañado, que la base no puede guardar, y limita lo que el navegador deja hacer a cada página. */
class Proteccion
{
    public function handle(Request $request, Closure $next): Response
    {
        abort_unless(mb_check_encoding($request->input(), 'UTF-8'), 400);

        $nonce = Vite::useCspNonce();
        $response = $next($request);

        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('X-Frame-Options', 'SAMEORIGIN'); // la ventana de imprimir muestra el PDF en un marco propio
        $response->headers->set('Referrer-Policy', 'same-origin');

        // Con `npm run dev` los archivos salen de otro puerto, y esta regla los bloquearía.
        if (! Vite::isRunningHot()) {
            $response->headers->set('Content-Security-Policy', implode('; ', [
                "default-src 'self'", "script-src 'self' 'nonce-{$nonce}'", "style-src 'self' 'unsafe-inline'",
                "img-src 'self' data:", "font-src 'self' data:", "object-src 'none'",
                "base-uri 'self'", "form-action 'self'", "frame-ancestors 'self'",
            ]));
        }

        return $response;
    }
}
