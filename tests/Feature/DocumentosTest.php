<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Factura;
use App\Models\Producto;
use App\Models\User;
use App\Support\Formato;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use OpenSpout\Reader\XLSX\Options;
use OpenSpout\Reader\XLSX\Reader;
use Tests\TestCase;

class DocumentosTest extends TestCase
{
    private Cliente $cliente;

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo('2026-12-23 10:00');
        $this->actingAs(User::factory()->cobrador()->create()->fresh());
        $this->cliente = Cliente::factory()->create(['nombre' => '=1+1 & Ñoña', 'documento' => '900555014-1']);
    }

    private function factura(string $vence, int $total, array $abonos = []): Factura
    {
        $factura = $this->cliente->facturas()->create([
            'user_id' => auth()->id(), 'fecha_emision' => '2026-09-01', 'fecha_vencimiento' => $vence, 'total' => $total,
        ]);
        foreach ($abonos as [$valor, $anulado]) {
            $factura->abonos()->create([
                'user_id' => auth()->id(), 'fecha' => '2026-12-01', 'valor' => $valor, 'medio' => 'efectivo', 'clave' => Str::uuid(),
                ...$anulado ? ['anulado_en' => now(), 'anulado_por' => auth()->id(), 'motivo_anulacion' => 'Prueba'] : [],
            ]);
        }

        return $factura;
    }

    public function test_escribe_el_valor_en_letras(): void
    {
        foreach ([
            1 => 'UN PESO M/CTE',
            21_000 => 'VEINTIÚN MIL PESOS M/CTE',
            800_000 => 'OCHOCIENTOS MIL PESOS M/CTE',
            1_000_000 => 'UN MILLÓN DE PESOS M/CTE',
            1_450_501 => 'UN MILLÓN CUATROCIENTOS CINCUENTA MIL QUINIENTOS UN PESOS M/CTE',
        ] as $valor => $letras) {
            $this->assertSame($letras, Formato::enLetras($valor));
        }
        $this->assertSame('900.555.014-1', Formato::documento('900555014-1'));
        $this->assertSame('32.555.418', Formato::documento('32555418'));
    }

    public function test_la_factura_se_abre_en_pdf_incluso_anulada(): void
    {
        $factura = $this->factura('2026-10-10', 800_000, [[150_000, false]]);
        $producto = Producto::create(['codigo' => 'ARR-500', 'nombre' => 'Arroz', 'unidad' => 'Bolsa', 'precio' => 8_000]);
        $factura->lineas()->create(['producto_id' => $producto->id, 'codigo' => 'ARR-500', 'descripcion' => 'Arroz', 'unidad' => 'Bolsa', 'precio_unitario' => 8_000, 'cantidad' => 100]);

        $ver = fn () => view('pdf.factura', ['f' => Factura::query()->conSaldo()->findOrFail($factura->id), 'plazo' => 39])->render();
        $this->assertStringContainsString('$ 650.000', $ver());
        $this->assertStringContainsString('Sin validez fiscal', $ver());
        $this->assertStringNotContainsString('ANULADA', $ver());

        $pdf = $this->get("/facturas/{$factura->id}/pdf")->assertOk()->assertHeader('Content-Type', 'application/pdf')
            ->assertHeader('Content-Disposition', "inline; filename=\"{$factura->numero}.pdf\"");
        $this->assertStringStartsWith('%PDF', $pdf->getContent());

        $factura->abonos()->update(['anulado_en' => now(), 'anulado_por' => auth()->id(), 'motivo_anulacion' => 'Prueba']);
        $factura->update(['anulada_en' => now(), 'anulada_por' => auth()->id(), 'motivo_anulacion' => 'Se facturó dos veces']);
        $this->assertStringContainsString('ANULADA', $ver());
        $this->assertStringNotContainsString('Abonos al', $ver());
        $this->get("/facturas/{$factura->id}/pdf")->assertOk();
        $this->get('/facturas/999999/pdf')->assertNotFound();
    }

    public function test_la_factura_se_reimprime_con_los_datos_del_dia_en_que_se_emitio(): void
    {
        $this->actingAs(User::factory()->create());
        $cliente = Cliente::factory()->create(['nombre' => 'Tienda Vieja', 'documento' => '32555418', 'ciudad' => 'Bello', 'telefono' => '300 555 0101', 'cupo' => 100_000]);
        $producto = Producto::create(['codigo' => 'VIEJO-1', 'nombre' => 'Arroz', 'unidad' => 'Bolsa', 'precio' => 1_000]);
        $this->post('/facturas', [
            'cliente_id' => $cliente->id, 'fecha_vencimiento' => '2026-12-30', 'lineas' => [['producto_id' => $producto->id, 'cantidad' => 2]],
        ])->assertSessionHasNoErrors();

        $cliente->update(['nombre' => 'Tienda Nueva', 'documento' => '71555302', 'ciudad' => 'Itagüí', 'telefono' => null]);
        $producto->update(['codigo' => 'NUEVO-1', 'unidad' => 'Caja']);

        $documento = view('pdf.factura', ['f' => Factura::query()->conSaldo()->latest('id')->firstOrFail(), 'plazo' => 7])->render();
        foreach (['Tienda Vieja', '32.555.418', 'Bello - 300 555 0101', 'VIEJO-1', 'Bolsa'] as $dato) {
            $this->assertStringContainsString($dato, $documento);
        }
    }

    public function test_el_estado_de_cuenta_dice_lo_mismo_en_pantalla_y_en_excel(): void
    {
        $vieja = $this->factura('2026-10-10', 800_000, [[150_000, false], [50_000, true]]);
        $hoy = $this->factura('2026-12-23', 100_000);
        $this->factura('2026-11-01', 2_000, [[2_000, false]]); // pagada: no va
        $this->factura('2026-11-01', 3_000)->update(['anulada_en' => now(), 'anulada_por' => auth()->id(), 'motivo_anulacion' => 'Prueba']);
        $url = "/clientes/{$this->cliente->id}/estado-de-cuenta";

        $this->get($url)->assertInertia(fn (Assert $p) => $p->component('Clientes/EstadoDeCuenta')
            ->where('corte', '2026-12-23')->where('total', 750_000)->where('vencido', 650_000)
            ->where('edades', [['edad' => 'al-dia', 'valor' => 100_000], ['edad' => '1-30', 'valor' => 0], ['edad' => '31-60', 'valor' => 0], ['edad' => 'mas-60', 'valor' => 650_000]])
            ->has('facturas', 2)
            ->where('facturas.0.numero', $vieja->numero)->where('facturas.0.mora', 74)->has('facturas.0.abonos', 1)
            ->where('facturas.1.numero', $hoy->numero)->where('facturas.1.mora', 0));

        $hojas = $this->leer($this->get("{$url}/excel")->assertOk()->assertDownload('estado-de-cuenta-11-nona-2026-12-23.xlsx')->getFile()->getPathname());
        $this->assertSame('Documento sin validez fiscal', $hojas['Facturas'][1][1]);
        $this->assertSame('=1+1 & Ñoña', $hojas['Facturas'][2][1]);
        $this->assertSame([100_000, 0, 0, 650_000, 650_000, 750_000], array_slice($hojas['Facturas'][7], 0, 6));
        $this->assertSame([74, 800_000, 150_000, 650_000], array_slice($hojas['Facturas'][10], 3));
        $this->assertSame([0, 100_000, 0, 100_000], array_slice($hojas['Facturas'][11], 3));
        $this->assertCount(2, $hojas['Abonos']);
        $this->assertSame(150_000, $hojas['Abonos'][1][4]);

        $this->assertStringStartsWith('%PDF', $this->get("{$url}/pdf")->assertOk()->getContent());
    }

    public function test_funciona_sin_deuda_y_exige_haber_entrado(): void
    {
        $url = "/clientes/{$this->cliente->id}/estado-de-cuenta";
        $this->get($url)->assertInertia(fn (Assert $p) => $p->where('total', 0)->where('facturas', []));
        $this->get("{$url}/pdf")->assertOk();
        $this->get("{$url}/excel")->assertOk();

        $this->post('/salir');
        foreach ([$url, "{$url}/pdf", "{$url}/excel", '/facturas/1/pdf'] as $ruta) {
            $this->get($ruta)->assertRedirect('/ingreso');
        }
    }

    private function leer(string $ruta): array
    {
        $lector = new Reader(new Options(SHOULD_PRESERVE_EMPTY_ROWS: true));
        $lector->open($ruta);
        $hojas = [];
        foreach ($lector->getSheetIterator() as $hoja) {
            foreach ($hoja->getRowIterator() as $fila) {
                $hojas[$hoja->getName()][] = $fila->toArray();
            }
        }
        $lector->close();

        return $hojas;
    }
}
