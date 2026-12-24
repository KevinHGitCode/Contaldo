<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Factura;
use App\Models\Producto;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class FacturaTest extends TestCase
{
    private User $admin;

    private Cliente $cliente;

    private Producto $producto;

    protected function setUp(): void
    {
        parent::setUp();
        $this->actingAs($this->admin = User::factory()->create());
        $this->cliente = Cliente::factory()->create(['cupo' => 500_000]);
        $this->producto = $this->producto('P1', 1);
    }

    private function producto(string $codigo, int $precio): Producto
    {
        return Producto::create(['codigo' => $codigo, 'nombre' => "Producto {$codigo}", 'unidad' => 'Unidad', 'precio' => $precio, 'activo' => true]);
    }

    private function datos(array $cambios = []): array
    {
        return [...[
            'cliente_id' => $this->cliente->id,
            'fecha_vencimiento' => today()->addDays(15)->toDateString(),
            'lineas' => [['producto_id' => $this->producto->id, 'cantidad' => 10]],
        ], ...$cambios];
    }

    private function vieja(int $total, int $venceEn): Factura
    {
        return $this->cliente->facturas()->create([
            'user_id' => $this->admin->id, 'fecha_emision' => today()->subDays(60), 'fecha_vencimiento' => today()->addDays($venceEn), 'total' => $total,
        ]);
    }

    private function abonar(Factura $factura, int $valor, bool $anulado = false): void
    {
        $factura->abonos()->create([
            'user_id' => $this->admin->id, 'fecha' => today(), 'valor' => $valor, 'medio' => 'efectivo', 'clave' => Str::uuid(),
            ...($anulado ? ['anulado_en' => now(), 'anulado_por' => $this->admin->id, 'motivo_anulacion' => 'Prueba'] : []),
        ]);
    }

    public function test_emite_con_el_total_del_servidor_y_copia_nombre_y_precio(): void
    {
        $otro = $this->producto('P2', 2_500);

        $this->post('/facturas', $this->datos([
            'total' => 1, // el navegador no decide el total ni el precio
            'lineas' => [
                ['producto_id' => $this->producto->id, 'cantidad' => 10, 'precio_unitario' => 0],
                ['producto_id' => $otro->id, 'cantidad' => 4],
            ],
        ]))->assertSessionHasNoErrors();

        $factura = Factura::query()->conSaldo()->sole();
        $this->assertSame([10_010, 10_010, 'pendiente'], [$factura->total, $factura->saldo, $factura->estado]);
        $this->assertTrue($factura->fecha_emision->isToday());

        $otro->update(['nombre' => 'Cambiado', 'precio' => 9_999]);
        $this->assertDatabaseHas('factura_lineas', ['producto_id' => $otro->id, 'descripcion' => 'Producto P2', 'precio_unitario' => 2_500, 'cantidad' => 4]);
    }

    public function test_el_cupo_se_puede_usar_completo_pero_ni_un_peso_mas(): void
    {
        $this->vieja(200_000, 5); // disponible: 300.000
        $lineas = fn (int $n) => ['lineas' => [['producto_id' => $this->producto->id, 'cantidad' => 1], ['producto_id' => $this->producto('X'.$n, $n - 1)->id, 'cantidad' => 1]]];

        $this->post('/facturas', $this->datos($lineas(300_001)))->assertSessionHasErrors(['total' => 'Supera el cupo disponible, que es de $ 300.000.']);
        $this->assertDatabaseCount('facturas', 1);

        $this->post('/facturas', $this->datos($lineas(300_000)))->assertSessionHasNoErrors();
        $this->post('/facturas', $this->datos())->assertSessionHasErrors(['total' => 'Este cliente no tiene cupo disponible.']);
        $this->assertDatabaseCount('facturas', 2);
    }

    public function test_cliente_con_cupo_cero_o_en_sobrecupo_no_recibe_facturas(): void
    {
        $this->cliente->update(['cupo' => 0]);
        $this->post('/facturas', $this->datos())->assertSessionHasErrors('total');

        $this->vieja(200_000, 5);
        $this->cliente->update(['cupo' => 100_000]);
        $this->post('/facturas', $this->datos())->assertSessionHasErrors('total');
    }

    public function test_con_deuda_vencida_pide_confirmar_pero_no_bloquea(): void
    {
        $this->vieja(100_000, -1);

        $this->post('/facturas', $this->datos())->assertSessionHasErrors('confirma_mora');
        $this->assertDatabaseCount('facturas', 1);

        $this->post('/facturas', $this->datos(['confirma_mora' => true]))->assertSessionHasNoErrors();
        $this->assertDatabaseCount('facturas', 2);
    }

    public function test_la_deuda_que_vence_hoy_no_pide_confirmar(): void
    {
        $this->vieja(100_000, 0);

        $this->post('/facturas', $this->datos())->assertSessionHasNoErrors();
    }

    public function test_rechaza_cliente_o_producto_inactivo(): void
    {
        $this->producto->update(['activo' => false]);
        $this->post('/facturas', $this->datos())->assertSessionHasErrors('lineas');

        $this->producto->update(['activo' => true]);
        $this->cliente->update(['activo' => false]);
        $this->post('/facturas', $this->datos())->assertSessionHasErrors('cliente_id');

        $this->assertDatabaseCount('facturas', 0);
    }

    #[DataProvider('cantidades')]
    public function test_rechaza_cantidades_invalidas(mixed $cantidad): void
    {
        $this->post('/facturas', $this->datos(['lineas' => [['producto_id' => $this->producto->id, 'cantidad' => $cantidad]]]))
            ->assertSessionHasErrors('lineas.0.cantidad');
    }

    public static function cantidades(): array
    {
        return [[0], [-1], ['1.5'], ['']];
    }

    public function test_rechaza_sin_lineas_repetidas_o_vencida_al_nacer(): void
    {
        $linea = ['producto_id' => $this->producto->id, 'cantidad' => 1];

        $this->post('/facturas', $this->datos(['lineas' => []]))->assertSessionHasErrors('lineas');
        $this->post('/facturas', $this->datos(['lineas' => [$linea, $linea]]))->assertSessionHasErrors('lineas.0.producto_id');
        $this->post('/facturas', $this->datos(['fecha_vencimiento' => today()->subDay()->toDateString()]))->assertSessionHasErrors('fecha_vencimiento');
        $this->assertDatabaseCount('facturas', 0);
    }

    public function test_anular_exige_motivo_libera_el_cupo_y_no_se_repite(): void
    {
        $factura = $this->vieja(400_000, 5);
        $url = "/facturas/{$factura->id}/anular";

        $this->post($url, ['motivo' => ''])->assertSessionHasErrors('motivo');
        $this->post($url, ['motivo' => 'Pedido repetido'])->assertSessionHasNoErrors();

        $factura = Factura::query()->conSaldo()->findOrFail($factura->id);
        $this->assertSame(['anulada', 0, $this->admin->id, 'Pedido repetido'], [$factura->estado, $factura->saldo, $factura->anulada_por, $factura->motivo_anulacion]);
        $this->assertSame(500_000, Cliente::query()->conCartera()->sole()->disponible);

        $this->post($url, ['motivo' => 'Otra vez no'])->assertSessionHasErrors('motivo');
        $this->assertSame('Pedido repetido', $factura->fresh()->motivo_anulacion);
    }

    public function test_no_anula_con_abonos_vigentes_pero_si_con_abonos_anulados(): void
    {
        $con = $this->vieja(100_000, 5);
        $this->abonar($con, 10_000);
        $this->post("/facturas/{$con->id}/anular", ['motivo' => 'Pedido repetido'])->assertSessionHasErrors('motivo');
        $this->assertNull($con->fresh()->anulada_en);

        $sin = $this->vieja(100_000, 5);
        $this->abonar($sin, 10_000, anulado: true);
        $this->post("/facturas/{$sin->id}/anular", ['motivo' => 'Pedido repetido'])->assertSessionHasNoErrors();
        $this->assertNotNull($sin->fresh()->anulada_en);
    }

    #[DataProvider('filtros')]
    public function test_filtra_y_busca(string $consulta, int $cuantas): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->get("/facturas?{$consulta}")->assertInertia(fn (Assert $page) => $page->component('Facturas/Index', false)->has('facturas.data', $cuantas));
    }

    public static function filtros(): array
    {
        return [
            ['', 17], ['estado=vencida', 9], ['estado=pendiente', 12], ['estado=parcial', 3], ['estado=pagada', 1], ['estado=anulada', 1],
            ['busca=FC-000118', 1], ['busca=118', 1], ['busca=dona+gloria', 4], ['busca=dona&estado=vencida', 3], ['busca=%25', 0],
        ];
    }

    public function test_el_detalle_muestra_lineas_abonos_y_saldo(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->get('/facturas/118')->assertInertia(fn (Assert $page) => $page
            ->component('Facturas/Detalle', false)
            ->where('factura.saldo', 650_000)->where('factura.estado', 'parcial')->where('factura.mora', 74)
            ->has('factura.lineas', 2)->has('factura.abonos', 2)->where('factura.anulacion', null));
        $this->get('/facturas/133')->assertInertia(fn (Assert $page) => $page->where('factura.anulacion.motivo', 'Se facturó dos veces el mismo pedido'));
        $this->get('/facturas/9999')->assertNotFound();
    }
}
