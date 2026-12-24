<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Producto;
use App\Models\User;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class SesionTest extends TestCase
{
    public function test_ingresa_y_sale(): void
    {
        $user = User::factory()->create();

        $this->post('/ingreso', ['email' => $user->email, 'password' => 'secreta'])->assertRedirect('/inicio');
        $this->assertAuthenticatedAs($user);

        $this->post('/salir')->assertRedirect('/ingreso');
        $this->assertGuest();
    }

    public function test_el_error_no_revela_si_el_correo_existe(): void
    {
        $user = User::factory()->create();
        $mensaje = 'El correo o la contraseña no coinciden.';

        $this->post('/ingreso', ['email' => $user->email, 'password' => 'mala'])->assertSessionHasErrors(['email' => $mensaje]);
        $this->post('/ingreso', ['email' => 'nadie@example.com', 'password' => 'mala'])->assertSessionHasErrors(['email' => $mensaje]);
    }

    public function test_al_quinto_fallo_se_bloquea_aunque_la_clave_sea_correcta(): void
    {
        $user = User::factory()->create();

        foreach (range(1, 5) as $_) {
            $this->post('/ingreso', ['email' => $user->email, 'password' => 'mala']);
        }

        $this->post('/ingreso', ['email' => $user->email, 'password' => 'secreta'])->assertSessionHasErrors('email');
        $this->assertGuest();

        $this->travel(61)->seconds();
        $this->post('/ingreso', ['email' => $user->email, 'password' => 'secreta']);
        $this->assertAuthenticated();
    }

    public function test_el_acceso_de_demostracion_entra_con_el_rol_y_se_puede_apagar(): void
    {
        User::factory()->create();
        $cobrador = User::factory()->cobrador()->create();

        config(['app.demo' => false]);
        $this->post('/ingreso/demo', ['rol' => 'admin'])->assertNotFound();
        $this->assertGuest();

        config(['app.demo' => true]);
        $this->post('/ingreso/demo', ['rol' => 'cobrador']);
        $this->assertAuthenticatedAs($cobrador);
    }

    public function test_sin_permiso_se_muestra_la_pagina_de_permisos(): void
    {
        $this->actingAs(User::factory()->cobrador()->create())
            ->get('/productos')
            ->assertForbidden()
            ->assertInertia(fn (Assert $page) => $page->component('Error', false)->where('codigo', 403));
    }

    #[DataProvider('rutas')]
    public function test_permisos_por_ruta(string $metodo, string $ruta, bool $cobradorPuede): void
    {
        $id = str_contains($ruta, 'productos')
            ? Producto::create(['codigo' => 'P1', 'nombre' => 'Panela', 'unidad' => 'Unidad', 'precio' => 100])->id
            : Cliente::factory()->create()->id;

        if (str_contains($ruta, 'usuarios')) {
            $id = User::factory()->create()->id;
        }

        if (str_contains($ruta, 'facturas')) {
            $id = Cliente::findOrFail($id)->facturas()->create([
                'user_id' => User::factory()->create()->id, 'fecha_emision' => today(), 'fecha_vencimiento' => today(), 'total' => 100,
            ])->id;
        }

        if (str_starts_with($ruta, '/abonos')) {
            $id = Cliente::findOrFail($id)->facturas()->create([
                'user_id' => User::factory()->create()->id, 'fecha_emision' => today(), 'fecha_vencimiento' => today(), 'total' => 100,
            ])->abonos()->create(['user_id' => User::firstOrFail()->id, 'fecha' => today(), 'valor' => 50, 'medio' => 'efectivo', 'clave' => Str::uuid()])->id;
        }

        $ruta = str_replace('{id}', (string) $id, $ruta);

        $this->call($metodo, $ruta)->assertRedirect('/ingreso');

        $respuesta = $this->actingAs(User::factory()->cobrador()->create())->call($metodo, $ruta);
        $cobradorPuede ? $respuesta->assertOk() : $respuesta->assertForbidden();
    }

    public static function rutas(): array
    {
        return [
            ['GET', '/panel', true],
            ['GET', '/cartera', true],
            ['GET', '/clientes', true],
            ['GET', '/clientes/{id}', true],
            ['GET', '/clientes/crear', false],
            ['POST', '/clientes', false],
            ['GET', '/clientes/{id}/editar', false],
            ['PUT', '/clientes/{id}', false],
            ['PUT', '/clientes/{id}/estado', false],
            ['GET', '/productos', false],
            ['POST', '/productos', false],
            ['PUT', '/productos/{id}', false],
            ['PUT', '/productos/{id}/estado', false],
            ['DELETE', '/productos/{id}', false],
            ['GET', '/facturas', true],
            ['GET', '/facturas/{id}', true],
            ['GET', '/facturas/crear', false],
            ['POST', '/facturas', false],
            ['POST', '/facturas/{id}/anular', false],
            ['GET', '/facturas/{id}/abonos/crear', true],
            ['GET', '/abonos/{id}', true],
            ['POST', '/abonos/{id}/anular', false],
            ['GET', '/empresa', false],
            ['PUT', '/empresa', false],
            ['GET', '/usuarios', false],
            ['POST', '/usuarios', false],
            ['PUT', '/usuarios/{id}', false],
            ['PUT', '/usuarios/{id}/estado', false],
        ];
    }
}
