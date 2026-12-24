<?php

use App\Http\Controllers\AbonoController;
use App\Http\Controllers\CarteraController;
use App\Http\Controllers\ClienteController;
use App\Http\Controllers\EmpresaController;
use App\Http\Controllers\EstadoDeCuentaController;
use App\Http\Controllers\FacturaController;
use App\Http\Controllers\PanelController;
use App\Http\Controllers\ProductoController;
use App\Http\Controllers\SesionController;
use App\Http\Controllers\UsuarioController;
use App\Http\Middleware\CuentaActiva;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => Inertia::render('Portada', ['demo' => config('app.demo')]));

Route::middleware('guest')->group(function () {
    Route::get('/ingreso', [SesionController::class, 'create'])->name('login');
    Route::post('/ingreso', [SesionController::class, 'store']);
    Route::post('/ingreso/demo', [SesionController::class, 'demo']);
});

// auth.session: si le cambian la contraseña a alguien, sus sesiones abiertas se cierran.
Route::middleware(['auth', 'auth.session', CuentaActiva::class])->group(function () {
    Route::post('/salir', [SesionController::class, 'destroy']);

    Route::get('/inicio', fn (Request $request) => redirect($request->user()->esAdmin() ? '/panel' : '/cartera'))->name('inicio');

    Route::get('/panel', PanelController::class);
    Route::get('/cartera', CarteraController::class);

    Route::get('/clientes', [ClienteController::class, 'index'])->name('clientes.index');
    Route::get('/clientes/{cliente}', [ClienteController::class, 'show'])->whereNumber('cliente')->name('clientes.show');
    Route::get('/clientes/{cliente}/estado-de-cuenta', [EstadoDeCuentaController::class, 'show'])->whereNumber('cliente');
    Route::get('/clientes/{cliente}/estado-de-cuenta/pdf', [EstadoDeCuentaController::class, 'pdf'])->whereNumber('cliente');
    Route::get('/clientes/{cliente}/estado-de-cuenta/excel', [EstadoDeCuentaController::class, 'excel'])->whereNumber('cliente');

    Route::get('/facturas', [FacturaController::class, 'index'])->name('facturas.index');
    Route::get('/facturas/{factura}', [FacturaController::class, 'show'])->whereNumber('factura')->name('facturas.show');
    Route::get('/facturas/{factura}/pdf', [FacturaController::class, 'pdf'])->whereNumber('factura');

    Route::get('/facturas/{factura}/abonos/crear', [AbonoController::class, 'create'])->whereNumber('factura');
    Route::post('/facturas/{factura}/abonos', [AbonoController::class, 'store'])->whereNumber('factura');
    Route::get('/abonos/{abono}', [AbonoController::class, 'show'])->whereNumber('abono')->name('abonos.show');

    Route::middleware('can:administrar')->group(function () {
        Route::get('/clientes/crear', [ClienteController::class, 'create']);
        Route::post('/clientes', [ClienteController::class, 'store']);
        Route::get('/clientes/{cliente}/editar', [ClienteController::class, 'edit'])->whereNumber('cliente');
        Route::put('/clientes/{cliente}', [ClienteController::class, 'update'])->whereNumber('cliente');
        Route::put('/clientes/{cliente}/estado', [ClienteController::class, 'estado'])->whereNumber('cliente');

        Route::get('/productos', [ProductoController::class, 'index'])->name('productos.index');
        Route::post('/productos', [ProductoController::class, 'store']);
        Route::put('/productos/{producto}', [ProductoController::class, 'update'])->whereNumber('producto');
        Route::put('/productos/{producto}/estado', [ProductoController::class, 'estado'])->whereNumber('producto');
        Route::delete('/productos/{producto}', [ProductoController::class, 'destroy'])->whereNumber('producto');

        Route::get('/facturas/crear', [FacturaController::class, 'create']);
        Route::post('/facturas', [FacturaController::class, 'store']);
        Route::post('/facturas/{factura}/anular', [FacturaController::class, 'anular'])->whereNumber('factura');
        Route::post('/abonos/{abono}/anular', [AbonoController::class, 'anular'])->whereNumber('abono');

        Route::get('/empresa', [EmpresaController::class, 'edit'])->name('empresa.edit');
        Route::put('/empresa', [EmpresaController::class, 'update']);

        Route::get('/usuarios', [UsuarioController::class, 'index'])->name('usuarios.index');
        Route::post('/usuarios', [UsuarioController::class, 'store']);
        Route::put('/usuarios/{usuario}', [UsuarioController::class, 'update'])->whereNumber('usuario');
        Route::put('/usuarios/{usuario}/estado', [UsuarioController::class, 'estado'])->whereNumber('usuario');
    });
});
