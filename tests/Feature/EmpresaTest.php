<?php

namespace Tests\Feature;

use App\Models\Abono;
use App\Models\Cliente;
use App\Models\Empresa;
use App\Models\Producto;
use App\Models\User;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EmpresaTest extends TestCase
{
    private const NUEVA = ['nombre' => 'El Surtidor SAS', 'nit' => '901.555.300-2', 'direccion' => '', 'ciudad' => 'Bello', 'telefono' => '604 555 0199'];

    public function test_la_factura_conserva_los_datos_con_los_que_se_emitio(): void
    {
        $this->actingAs(User::factory()->create());
        $vieja = $this->emitir();
        $this->put('/empresa', self::NUEVA)->assertRedirect('/empresa');
        $nueva = $this->emitir();

        $this->get("/facturas/{$vieja}")->assertInertia(fn (Assert $page) => $page
            ->where('factura.emisor.nombre', 'Distribuidora El Surtidor')->where('factura.emisor.nit', '900555300-1'));
        $this->get("/facturas/{$nueva}")->assertInertia(fn (Assert $page) => $page
            ->where('factura.emisor.nombre', 'El Surtidor SAS')->where('factura.emisor.nit', '901555300-2')->where('factura.emisor.direccion', null));

        // El comprobante lleva el emisor de su factura, no el actual.
        $this->post("/facturas/{$vieja}/abonos", ['valor' => 10, 'fecha' => today()->toDateString(), 'medio' => 'efectivo', 'clave' => Str::uuid()->toString()]);
        $this->get('/abonos/'.Abono::sole()->id)->assertInertia(fn (Assert $page) => $page->where('emisor.nombre', 'Distribuidora El Surtidor'));
    }

    public function test_exige_nombre_y_un_nit_valido(): void
    {
        $this->actingAs(User::factory()->create())
            ->put('/empresa', [...self::NUEVA, 'nombre' => '', 'nit' => '90A'])->assertSessionHasErrors(['nombre', 'nit']);
        $this->assertSame('Distribuidora El Surtidor', Empresa::actual()->nombre);
    }

    private function emitir(): int
    {
        $producto = Producto::firstOrCreate(['codigo' => 'P1'], ['nombre' => 'Panela', 'unidad' => 'Unidad', 'precio' => 100]);
        $cliente = Cliente::factory()->create(['cupo' => 1_000]);
        $this->post('/facturas', [
            'cliente_id' => $cliente->id, 'fecha_vencimiento' => today()->toDateString(),
            'lineas' => [['producto_id' => $producto->id, 'cantidad' => 1]],
        ])->assertSessionHasNoErrors();

        return $cliente->facturas()->sole()->id;
    }
}
