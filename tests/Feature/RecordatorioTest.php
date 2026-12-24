<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Factura;
use App\Models\User;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RecordatorioTest extends TestCase
{
    private Cliente $cliente;

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo('2026-12-23 10:00');
        config(['app.whatsapp_prueba' => '570000000000']);
        $this->actingAs(User::factory()->cobrador()->create());
        $this->cliente = Cliente::factory()->create(['nombre' => 'Tienda Ñoña & Cía', 'telefono' => '300 555 0132']);
    }

    private function factura(string $vence, int $total, int $abonado = 0): Factura
    {
        $factura = $this->cliente->facturas()->create([
            'user_id' => auth()->id(), 'fecha_emision' => '2026-09-01', 'fecha_vencimiento' => $vence, 'total' => $total,
        ]);
        if ($abonado) {
            $factura->abonos()->create(['user_id' => auth()->id(), 'fecha' => today(), 'valor' => $abonado, 'medio' => 'efectivo', 'clave' => Str::uuid()]);
        }

        return $factura;
    }

    public function test_el_mensaje_lleva_solo_lo_vencido_y_va_al_numero_de_prueba(): void
    {
        $ayer = $this->factura('2026-12-22', 50_000);
        $vieja = $this->factura('2026-10-10', 800_000, 150_000);
        $this->factura('2026-12-23', 1_000); // vence hoy: no se cobra todavía
        $this->factura('2026-11-01', 2_000, 2_000);
        $this->factura('2026-11-01', 3_000)->update(['anulada_en' => now(), 'anulada_por' => auth()->id(), 'motivo_anulacion' => 'Prueba']);

        $esperado = "Hola, Tienda Ñoña & Cía. Le escribimos de Distribuidora El Surtidor.\n\nTiene estas facturas vencidas:\n"
            ."{$vieja->numero}, venció el 10/10/2026 (74 días): $ 650.000\n{$ayer->numero}, venció el 22/12/2026 (1 día): $ 50.000\n\n"
            ."Total vencido: $ 700.000\n\n¿Cuándo podemos pasar por el abono? Gracias.";

        $this->get("/clientes/{$this->cliente->id}")->assertInertia(fn (Assert $page) => $page
            ->where('recordatorio.mensaje', $esperado)
            ->where('recordatorio.enlace', function (string $enlace) use ($esperado) {
                parse_str(parse_url($enlace, PHP_URL_QUERY), $consulta);

                return str_starts_with($enlace, 'https://wa.me/570000000000?') && $consulta === ['text' => $esperado];
            }));
    }

    public function test_sin_deuda_vencida_no_se_ofrece(): void
    {
        $this->factura('2026-12-23', 1_000);
        $this->get("/clientes/{$this->cliente->id}")->assertInertia(fn (Assert $page) => $page->where('recordatorio', null));
    }

    public function test_sin_numero_de_prueba_no_hay_enlace(): void
    {
        config(['app.whatsapp_prueba' => '']);
        $this->factura('2026-12-01', 1_000);
        $this->get("/clientes/{$this->cliente->id}")->assertInertia(fn (Assert $page) => $page->has('recordatorio.mensaje')->where('recordatorio.enlace', null));
    }
}
