<?php

namespace Tests\Feature;

use App\Models\Abono;
use App\Models\Cliente;
use App\Models\Factura;
use App\Models\User;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AbonoTest extends TestCase
{
    private User $cobrador;

    private Cliente $cliente;

    private Factura $factura;

    protected function setUp(): void
    {
        parent::setUp();
        $this->actingAs($this->cobrador = User::factory()->cobrador()->create());
        $this->cliente = Cliente::factory()->create(['cupo' => 300_000]);
        $this->factura = $this->cliente->facturas()->create([
            'user_id' => $this->cobrador->id, 'fecha_emision' => today()->subDays(20), 'fecha_vencimiento' => today()->subDays(5), 'total' => 300_000,
        ]);
    }

    private function abonar(array $cambios = [])
    {
        return $this->post("/facturas/{$this->factura->id}/abonos", [...[
            'valor' => 100_000, 'fecha' => today()->toDateString(), 'medio' => 'efectivo', 'clave' => Str::uuid()->toString(),
        ], ...$cambios]);
    }

    private function estado(): array
    {
        $f = Factura::query()->conSaldo()->findOrFail($this->factura->id);

        return [$f->saldo, $f->estado, $f->mora];
    }

    public function test_un_abono_parcial_baja_el_saldo_y_uno_total_la_paga(): void
    {
        $this->abonar()->assertSessionHasNoErrors()->assertRedirect('/abonos/'.Abono::sole()->id);
        $this->assertSame([200_000, 'parcial', 5], $this->estado());
        $this->assertSame($this->cobrador->id, Abono::sole()->user_id);

        $this->abonar(['valor' => 200_000])->assertSessionHasNoErrors();
        $this->assertSame([0, 'pagada', 0], $this->estado());
        $this->assertSame(300_000, Cliente::query()->conCartera()->sole()->disponible);

        $this->abonar(['valor' => 1])->assertSessionHasErrors(['valor' => 'Esta factura ya está pagada.']);
        $this->get("/facturas/{$this->factura->id}/abonos/crear")->assertRedirect("/facturas/{$this->factura->id}");
    }

    #[DataProvider('invalidos')]
    public function test_rechaza_datos_invalidos(string $campo, mixed $valor): void
    {
        $this->abonar([$campo => $valor])->assertSessionHasErrors($campo);
        $this->assertSame(0, Abono::count());
    }

    public static function invalidos(): array
    {
        return [
            ['valor', 300_001], ['valor', 0], ['valor', -5], ['valor', 10.5], ['valor', ''],
            ['fecha', '2999-01-01'], ['fecha', '2020-01-01'], ['fecha', 'ayer'],
            ['medio', 'cheque'], ['clave', ''],
        ];
    }

    public function test_acepta_la_fecha_de_emision_y_la_de_hoy(): void
    {
        $this->abonar(['fecha' => today()->subDays(20)->toDateString()])->assertSessionHasNoErrors();
        $this->abonar()->assertSessionHasNoErrors();
    }

    public function test_un_doble_toque_registra_un_solo_abono(): void
    {
        $clave = Str::uuid()->toString();
        $this->abonar(['clave' => $clave]);
        $this->abonar(['clave' => $clave])->assertSessionHasNoErrors()->assertRedirect('/abonos/'.Abono::sole()->id);

        $this->abonar(['clave' => $clave, 'valor' => 50_000])->assertSessionHasErrors('clave');
        $this->assertSame([200_000, 'parcial', 5], $this->estado());
    }

    public function test_un_cliente_inactivo_puede_abonar(): void
    {
        $this->cliente->update(['activo' => false]);
        $this->abonar()->assertSessionHasNoErrors();
    }

    public function test_una_factura_anulada_no_recibe_abonos(): void
    {
        $this->factura->update(['anulada_en' => now(), 'anulada_por' => $this->cobrador->id, 'motivo_anulacion' => 'Prueba']);
        $this->abonar()->assertSessionHasErrors('valor');
    }

    public function test_anular_devuelve_el_saldo_y_libera_la_factura_para_anularla(): void
    {
        $this->abonar();
        $abono = Abono::sole();
        $this->actingAs($admin = User::factory()->create());

        $this->post("/abonos/{$abono->id}/anular", ['motivo' => ''])->assertSessionHasErrors('motivo');
        $this->post("/abonos/{$abono->id}/anular", ['motivo' => 'Valor mal escrito'])->assertSessionHasNoErrors();
        $this->assertSame([300_000, 'pendiente', 5], $this->estado());

        $this->post("/abonos/{$abono->id}/anular", ['motivo' => 'Otra vez no'])->assertSessionHasErrors('motivo');
        $this->get("/abonos/{$abono->id}")->assertInertia(fn (Assert $page) => $page->component('Abonos/Comprobante')
            ->where('abono.valor', 100_000)->where('abono.anulado', true)
            ->where('abono.anulacion.quien', $admin->name)->where('abono.anulacion.motivo', 'Valor mal escrito')
            ->where('factura.saldo', 300_000)->where('cliente.id', $this->cliente->id));

        $this->post("/facturas/{$this->factura->id}/anular", ['motivo' => 'Ya sin abonos'])->assertSessionHasNoErrors();
    }
}
