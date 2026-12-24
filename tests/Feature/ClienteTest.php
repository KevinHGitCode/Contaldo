<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Factura;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ClienteTest extends TestCase
{
    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = User::factory()->create();
        $this->actingAs($this->admin);
    }

    private function datos(array $cambios = []): array
    {
        return [...['nombre' => 'Tienda Nueva', 'documento' => '12345678', 'telefono' => '', 'ciudad' => '', 'cupo' => 500_000, 'plazo_dias' => 15], ...$cambios];
    }

    private function factura(Cliente $cliente, int $total, int $venceEn, array $abonos = [], bool $anulada = false): Factura
    {
        $factura = $cliente->facturas()->create([
            'user_id' => $this->admin->id,
            'fecha_emision' => today()->subDays(120),
            'fecha_vencimiento' => today()->addDays($venceEn),
            'total' => $total,
            ...($anulada ? ['anulada_en' => now(), 'anulada_por' => $this->admin->id, 'motivo_anulacion' => 'Prueba'] : []),
        ]);

        foreach ($abonos as [$valor, $anulado]) {
            $factura->abonos()->create([
                'user_id' => $this->admin->id, 'fecha' => today(), 'valor' => $valor, 'medio' => 'efectivo', 'clave' => Str::uuid(),
                ...($anulado ? ['anulado_en' => now(), 'anulado_por' => $this->admin->id, 'motivo_anulacion' => 'Prueba'] : []),
            ]);
        }

        return $factura;
    }

    private function conCartera(Cliente $cliente): Cliente
    {
        return Cliente::query()->conCartera()->findOrFail($cliente->id);
    }

    public function test_crea_un_cliente_y_guarda_el_documento_sin_puntos(): void
    {
        $this->post('/clientes', $this->datos(['documento' => '12.345.678', 'cupo' => 0]))->assertSessionHasNoErrors();

        $this->assertDatabaseHas('clientes', ['documento' => '12345678', 'cupo' => 0, 'activo' => true]);
    }

    public function test_no_repite_documento_aunque_cambien_los_puntos(): void
    {
        $otro = Cliente::factory()->create(['documento' => '12345678']);

        $this->post('/clientes', $this->datos(['documento' => '12.345.678']))->assertSessionHasErrors('documento');
        $this->put("/clientes/{$otro->id}", $this->datos())->assertSessionHasNoErrors();
    }

    #[DataProvider('invalidos')]
    public function test_rechaza_datos_invalidos(string $campo, mixed $valor): void
    {
        $this->post('/clientes', $this->datos([$campo => $valor]))->assertSessionHasErrors($campo);
        $this->assertDatabaseCount('clientes', 0);
    }

    public static function invalidos(): array
    {
        return [
            ['nombre', ''], ['documento', ''], ['documento', 'ABC123'],
            ['cupo', ''], ['cupo', -1], ['cupo', '1000.5'], ['plazo_dias', ''], ['plazo_dias', -1],
        ];
    }

    public function test_calcula_saldo_vencido_mora_y_disponible(): void
    {
        $cliente = Cliente::factory()->create(['cupo' => 1_000_000]);
        $this->factura($cliente, 400_000, -40, [[100_000, false], [50_000, true]]); // debe 300.000: el abono anulado no cuenta
        $this->factura($cliente, 200_000, 0);                                       // vence hoy: al día
        $this->factura($cliente, 90_000, -80, [[90_000, false]]);                   // pagada: no da mora
        $this->factura($cliente, 999_000, -90, anulada: true);                      // anulada: no suma

        $c = $this->conCartera($cliente);

        $this->assertSame([500_000, 300_000, 40, 500_000], [$c->saldo, $c->vencido, $c->mora, $c->disponible]);
    }

    public function test_estado_de_cada_factura(): void
    {
        $cliente = Cliente::factory()->create();
        $ids = [
            'pendiente' => $this->factura($cliente, 100, -1)->id,
            'parcial' => $this->factura($cliente, 100, 5, [[40, false]])->id,
            'pagada' => $this->factura($cliente, 100, -5, [[100, false]])->id,
            'anulada' => $this->factura($cliente, 100, -5, anulada: true)->id,
        ];

        $facturas = Factura::query()->conSaldo()->get()->keyBy('id');

        foreach ($ids as $estado => $id) {
            $this->assertSame($estado, $facturas[$id]->estado);
        }
        $this->assertSame([1, 0, 0, 0], array_map(fn ($id) => $facturas[$id]->mora, array_values($ids)));
    }

    public function test_bajar_el_cupo_bajo_el_saldo_se_permite_y_deja_disponible_en_cero(): void
    {
        $cliente = Cliente::factory()->create(['documento' => '12345678', 'cupo' => 1_000_000]);
        $this->factura($cliente, 800_000, 5);

        $this->put("/clientes/{$cliente->id}", $this->datos(['cupo' => 300_000]))->assertSessionHasNoErrors();

        $this->assertSame([300_000, 0], [$this->conCartera($cliente)->cupo, $this->conCartera($cliente)->disponible]);
    }

    public function test_desactiva_y_activa_sin_perder_la_deuda(): void
    {
        $cliente = Cliente::factory()->create();
        $this->factura($cliente, 100_000, 5);

        $this->put("/clientes/{$cliente->id}/estado", ['activo' => false]);
        $c = $this->conCartera($cliente);
        $this->assertFalse($c->activo);
        $this->assertSame(100_000, $c->saldo);

        $this->put("/clientes/{$cliente->id}/estado", ['activo' => true]);
        $this->assertTrue($cliente->fresh()->activo);
    }

    public function test_la_base_rechaza_dinero_en_cero_y_anulaciones_a_medias(): void
    {
        $factura = $this->factura(Cliente::factory()->create(), 100, 5);

        foreach (['UPDATE facturas SET total = 0', 'UPDATE facturas SET anulada_en = NOW()', "UPDATE facturas SET fecha_vencimiento = '2000-01-01'"] as $sql) {
            try {
                $factura->getConnection()->statement($sql);
                $this->fail("La base aceptó: {$sql}");
            } catch (QueryException $e) {
                $this->assertStringContainsString('constraint', $e->getMessage());
            }
        }
    }

    public function test_los_datos_de_ejemplo_cuadran_y_la_ficha_los_muestra(): void
    {
        $this->seed(DatabaseSeeder::class);

        $clientes = Cliente::query()->conCartera()->get();
        $this->assertSame([11_610_000, 4_700_000], [$clientes->sum('saldo'), $clientes->sum('vencido')]);
        $this->assertDatabaseCount('facturas', 17);
        $this->assertSame(0, Factura::all()->filter(fn ($f) => $f->total !== $f->lineas()->get()->sum(fn ($l) => $l->precio_unitario * $l->cantidad))->count());

        $gloria = $clientes->firstWhere('nombre', 'Tienda Doña Gloria');
        $this->get("/clientes/{$gloria->id}")->assertInertia(fn (Assert $page) => $page
            ->component('Clientes/Ficha', false)
            ->where('cliente.saldo', 1_450_000)->where('cliente.mora', 74)->where('cliente.disponible', 550_000)
            ->has('facturas', 4)->has('abonos', 4)
            ->where('facturas.0.numero', 'FC-000134')->where('facturas.0.estado', 'parcial')->where('facturas.0.mora', 13)
            ->where('abonos.2.anulado', true));
    }
}
