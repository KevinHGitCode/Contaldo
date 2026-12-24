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

// Hasta 18 cifras: con más, el número no cabe en un entero y la página fallaría en vez de decir que no existe.
Route::patterns(array_fill_keys(['cliente', 'factura', 'abono', 'producto', 'usuario'], '\d{1,18}'));

Route::get('/', fn () => Inertia::render('Portada'));

Route::middleware('guest')->group(function () {
    Route::get('/ingreso', [SesionController::class, 'create'])->name('login');

    // Por conexión; además, store() frena cada correo al quinto fallo.
    Route::middleware('throttle:30,1')->group(function () {
        Route::post('/ingreso', [SesionController::class, 'store']);
        Route::post('/ingreso/demo', [SesionController::class, 'demo']);
    });
});

// auth.session: si le cambian la contraseña a alguien, sus sesiones abiertas se cierran.
Route::middleware(['auth', 'auth.session', CuentaActiva::class])->group(function () {
    Route::post('/salir', [SesionController::class, 'destroy']);

    Route::get('/inicio', fn (Request $request) => redirect($request->user()->esAdmin() ? '/panel' : '/cartera'))->name('inicio');

    Route::get('/panel', PanelController::class);
    Route::get('/cartera', CarteraController::class);

    Route::get('/clientes', [ClienteController::class, 'index'])->name('clientes.index');
    Route::get('/clientes/{cliente}', [ClienteController::class, 'show'])->name('clientes.show');
    Route::get('/clientes/{cliente}/estado-de-cuenta', [EstadoDeCuentaController::class, 'show']);
    Route::get('/clientes/{cliente}/estado-de-cuenta/pdf', [EstadoDeCuentaController::class, 'pdf']);
    Route::get('/clientes/{cliente}/estado-de-cuenta/excel', [EstadoDeCuentaController::class, 'excel']);

    Route::get('/facturas', [FacturaController::class, 'index'])->name('facturas.index');
    Route::get('/facturas/{factura}', [FacturaController::class, 'show'])->name('facturas.show');
    Route::get('/facturas/{factura}/pdf', [FacturaController::class, 'pdf']);

    Route::get('/facturas/{factura}/abonos/crear', [AbonoController::class, 'create']);
    Route::post('/facturas/{factura}/abonos', [AbonoController::class, 'store']);
    Route::get('/abonos/{abono}', [AbonoController::class, 'show'])->name('abonos.show');

    Route::middleware('can:administrar')->group(function () {
        Route::get('/clientes/crear', [ClienteController::class, 'create']);
        Route::post('/clientes', [ClienteController::class, 'store']);
        Route::get('/clientes/{cliente}/editar', [ClienteController::class, 'edit']);
        Route::put('/clientes/{cliente}', [ClienteController::class, 'update']);
        Route::put('/clientes/{cliente}/estado', [ClienteController::class, 'estado']);

        Route::get('/productos', [ProductoController::class, 'index'])->name('productos.index');
        Route::post('/productos', [ProductoController::class, 'store']);
        Route::put('/productos/{producto}', [ProductoController::class, 'update']);
        Route::put('/productos/{producto}/estado', [ProductoController::class, 'estado']);
        Route::delete('/productos/{producto}', [ProductoController::class, 'destroy']);

        Route::get('/facturas/crear', [FacturaController::class, 'create']);
        Route::post('/facturas', [FacturaController::class, 'store']);
        Route::post('/facturas/{factura}/anular', [FacturaController::class, 'anular']);
        Route::post('/abonos/{abono}/anular', [AbonoController::class, 'anular']);

        Route::get('/empresa', [EmpresaController::class, 'edit'])->name('empresa.edit');
        Route::put('/empresa', [EmpresaController::class, 'update']);

        Route::get('/usuarios', [UsuarioController::class, 'index'])->name('usuarios.index');
        Route::post('/usuarios', [UsuarioController::class, 'store']);
        Route::put('/usuarios/{usuario}', [UsuarioController::class, 'update']);
        Route::put('/usuarios/{usuario}/estado', [UsuarioController::class, 'estado']);
    });
});
