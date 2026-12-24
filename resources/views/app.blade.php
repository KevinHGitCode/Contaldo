<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    {{-- Sin esto, el iPhone vuelve llamada cualquier número que parezca teléfono. --}}
    <meta name="format-detection" content="telephone=no">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <script nonce="{{ Vite::cspNonce() }}">try { document.documentElement.dataset.tema = localStorage.getItem('tema') ?? '' } catch {}</script>
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    @inertiaHead
</head>
<body>
    @inertia
</body>
</html>
