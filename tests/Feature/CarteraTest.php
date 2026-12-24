<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Factura;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CarteraTest extends TestCase
{
    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->actingAs($this->user = User::factory()->cobrador()->create());
    }

    private function factura(Cliente $cliente, int $total, int $mora): Factura
    {
        return $cliente->facturas()->create([
            'user_id' => $this->user->id, 'fecha_emision' => today()->subDays(200), 'fecha_vencimiento' => today()->subDays($mora), 'total' => $total,
        ]);
    }

    public function test_reparte_por_edades_en_los_dias_limite(): void
    {
        $cliente = Cliente::factory()->create();
        foreach ([-10 => 1, 0 => 2, 1 => 10, 30 => 20, 31 => 100, 60 => 200, 61 => 1_000, 150 => 2_000] as $mora => $total) {
            $this->factura($cliente, $total, $mora);
        }

        $this->get('/cartera')->assertInertia(fn (Assert $page) => $page->component('Cartera/Index')
            ->where('clientes.0.edades', [3, 30, 300, 3_000])
            ->where('clientes.0.saldo', 3_333)->where('clientes.0.vencido', 3_330)->where('clientes.0.mora', 150));
    }

    public function test_solo_cuenta_saldos_vivos_y_ordena_por_atraso(): void
    {
        [$alDia, $atrasado, $pagado] = Cliente::factory()->count(3)->create();
        $this->factura($alDia, 500, -5);
        $vieja = $this->factura($atrasado, 1_000, 40);
        $this->factura($atrasado, 700, 3);
        $this->abonar($vieja, 400);
        $this->abonar($this->factura($pagado, 300, 90), 300);
        $this->factura($pagado, 900, 90)->update(['anulada_en' => now(), 'anulada_por' => $this->user->id, 'motivo_anulacion' => 'Prueba']);
        $atrasado->update(['activo' => false]); // su deuda sigue en la cartera (RN-19)

        $this->get('/cartera')->assertInertia(fn (Assert $page) => $page->has('clientes', 2)
            ->where('clientes.0.id', $atrasado->id)->where('clientes.0.edades', [0, 700, 600, 0])->where('clientes.0.factura', $vieja->id)
            ->where('clientes.1.id', $alDia->id)->where('clientes.1.mora', 0));
    }

    public function test_cada_valor_lleva_a_las_facturas_que_lo_forman(): void
    {
        $this->seed(DatabaseSeeder::class);
        $clientes = $this->get('/cartera')->viewData('page')['props']['clientes'];
        $this->assertNotEmpty($clientes);

        foreach ($clientes as $c) {
            $this->assertSame($c['saldo'], array_sum($c['edades']));

            foreach (array_keys(Factura::EDADES) as $i => $edad) {
                $facturas = $this->get("/facturas?edad={$edad}&cliente={$c['id']}")->viewData('page')['props']['facturas']['data'];
                $this->assertSame($c['edades'][$i], array_sum(array_column($facturas, 'saldo')), "{$c['nombre']} {$edad}");
            }
        }
    }

    public function test_un_filtro_desconocido_se_ignora(): void
    {
        $this->factura(Cliente::factory()->create(), 100, 5);
        $this->get('/facturas?edad=rara&cliente=999')->assertInertia(fn (Assert $page) => $page->has('facturas.data', 1)->where('edad', null)->where('cliente', null));
    }

    public function test_sin_deudas_no_hay_clientes(): void
    {
        Cliente::factory()->create();
        $this->get('/inicio')->assertRedirect('/cartera');
        $this->get('/cartera')->assertInertia(fn (Assert $page) => $page->has('clientes', 0));
    }

    private function abonar(Factura $factura, int $valor): void
    {
        $factura->abonos()->create(['user_id' => $this->user->id, 'fecha' => today(), 'valor' => $valor, 'medio' => 'efectivo', 'clave' => Str::uuid()]);
    }
}
