<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/** Quien manda datos a mano, sin usar los formularios, recibe un rechazo; nunca un error del servidor. */
class EntradasRarasTest extends TestCase
{
    use RefreshDatabase;

    private const ENORME = '99999999999999999999';

    protected function setUp(): void
    {
        parent::setUp();
        config(['app.debug' => false]); // sin la página de detalle, que tarda segundos por error
        $this->seed();
        $this->actingAs(User::firstWhere('rol', 'admin'));
    }

    public function test_las_direcciones_escritas_a_mano(): void
    {
        $fallas = [];

        foreach ([
            '/facturas?estado[]=x', '/facturas?busca[]=x', '/facturas?edad[]=x', '/facturas?cliente[]=x', '/facturas?page[]=2',
            '/facturas?page=-1', '/facturas?page='.self::ENORME, '/facturas?cliente='.self::ENORME, '/facturas?busca='.self::ENORME,
            '/facturas?busca=%00', '/facturas?busca=%FF%FE', "/facturas?busca=' OR 1=1 --", '/facturas/crear?cliente[]=1',
            '/facturas/'.self::ENORME, '/facturas/'.self::ENORME.'/pdf', '/facturas/'.self::ENORME.'/abonos/crear', '/abonos/'.self::ENORME,
            '/clientes/'.self::ENORME, '/clientes/'.self::ENORME.'/editar', '/clientes/'.self::ENORME.'/estado-de-cuenta', '/clientes/0',
        ] as $url) {
            $estado = $this->get($url)->status();
            $estado < 500 || $fallas[] = "{$url}: {$estado}";
        }

        $this->assertSame([], $fallas);
    }

    public function test_los_formularios_con_tipos_que_no_esperan(): void
    {
        $hoy = today()->toDateString();
        $raros = [['x'], self::ENORME, "\xFF\xFE"];
        $formularios = [
            ['post', '/clientes', ['nombre' => 'N', 'documento' => '1234567', 'telefono' => '1', 'ciudad' => 'M', 'cupo' => 1000, 'plazo_dias' => 1]],
            ['put', '/clientes/7/estado', ['activo' => true]],
            ['post', '/productos', ['codigo' => 'ZZ', 'nombre' => 'N', 'unidad' => 'Caja', 'precio' => 100]],
            ['post', '/facturas', ['cliente_id' => 9, 'fecha_vencimiento' => $hoy, 'confirma_mora' => true, 'lineas' => [['producto_id' => 1, 'cantidad' => 1]]]],
            ['post', '/facturas/139/abonos', ['valor' => 1, 'fecha' => $hoy, 'medio' => 'efectivo', 'clave' => 'x']],
            ['post', '/facturas/139/anular', ['motivo' => 'x']],
            ['put', '/empresa', ['nombre' => 'N', 'nit' => '900555300-1', 'direccion' => '', 'ciudad' => '', 'telefono' => '']],
            ['post', '/usuarios', ['name' => 'N', 'email' => 'n@n.test', 'rol' => 'cobrador', 'password' => '12345678']],
        ];
        $fallas = [];

        foreach ($formularios as [$metodo, $url, $datos]) {
            foreach (array_keys($datos) as $campo) {
                foreach ($raros as $i => $raro) {
                    DB::beginTransaction(); // cada intento parte de los mismos datos
                    $estado = $this->{$metodo}($url, [...$datos, $campo => $raro])->status();
                    DB::rollBack();
                    $estado < 500 || $fallas[] = "{$url} {$campo} #{$i}: {$estado}";
                }
            }
        }

        foreach ([[1], ['x'], [[]], [[1]], [['producto_id' => [1], 'cantidad' => [1]]], [['producto_id' => 1, 'cantidad' => self::ENORME]]] as $i => $lineas) {
            $estado = $this->post('/facturas', ['cliente_id' => 9, 'fecha_vencimiento' => $hoy, 'lineas' => $lineas])->status();
            $estado < 500 || $fallas[] = "/facturas lineas #{$i}: {$estado}";
        }

        $this->assertSame([], $fallas);
    }

    public function test_cada_pagina_lleva_las_cabeceras_de_seguridad(): void
    {
        $r = $this->get('/panel')->assertHeader('X-Frame-Options', 'SAMEORIGIN')->assertHeader('X-Content-Type-Options', 'nosniff');
        preg_match("/'nonce-(\w+)'/", $r->headers->get('Content-Security-Policy'), $nonce);

        // Todo script que se ejecuta lleva el permiso; si falta en uno, el navegador lo bloquea.
        $this->assertSame(0, preg_match_all('/<script(?![^>]*(nonce="'.$nonce[1].'"|application\/json))/', $r->content()));
    }

    public function test_frena_a_quien_prueba_muchos_correos(): void
    {
        auth()->logout();

        foreach (range(1, 30) as $i) {
            $this->post('/ingreso', ['email' => "u{$i}@contaldo.test", 'password' => 'contaldo']);
        }

        $this->post('/ingreso', ['email' => 'laura@contaldo.test', 'password' => 'contaldo'])->assertStatus(429);
        $this->assertGuest();
    }

    public function test_el_ingreso(): void
    {
        auth()->logout();

        foreach ([['email' => [], 'password' => []], ['email' => ['a' => 1], 'password' => 'x'], ['email' => 'a@a.co', 'password' => "\0"], ['email' => 'a@a.co', 'password' => str_repeat('x', 100_000)]] as $datos) {
            $this->post('/ingreso', $datos)->assertSessionHasErrors();
        }
    }
}
