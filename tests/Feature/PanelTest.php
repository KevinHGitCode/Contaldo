<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PanelTest extends TestCase
{
    public function test_cada_rol_entra_a_su_inicio(): void
    {
        $this->actingAs(User::factory()->create())->get('/inicio')->assertRedirect('/panel');
        $this->actingAs(User::factory()->cobrador()->create())->get('/inicio')->assertRedirect('/cartera');
    }

    public function test_las_cifras_coinciden_con_la_cartera(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->actingAs(User::firstOrFail());
        $cartera = collect($this->get('/cartera')->viewData('page')['props']['clientes']);
        $panel = $this->get('/panel')->viewData('page')['props'];

        $this->assertGreaterThan(0, $panel['total']);
        $this->assertSame($cartera->sum('saldo'), $panel['total']);
        $this->assertSame($cartera->sum('vencido'), $panel['vencido']);
        $this->assertSame($panel['total'], collect($panel['edades'])->sum('valor'));
        foreach ($panel['edades'] as $i => $edad) {
            $this->assertSame($cartera->sum(fn ($c) => $c['edades'][$i]), $edad['valor']);
        }
        $this->assertSame($cartera->pluck('saldo')->sortDesc()->take(5)->values()->all(), array_column($panel['deudores'], 'saldo'));
    }

    public function test_el_recaudo_cuenta_solo_abonos_vigentes_de_este_mes(): void
    {
        $this->travelTo('2026-12-23 10:00');
        $user = User::factory()->create();
        $factura = Cliente::factory()->create()->facturas()->create([
            'user_id' => $user->id, 'fecha_emision' => '2026-11-01', 'fecha_vencimiento' => '2026-12-30', 'total' => 100_000,
        ]);
        foreach ([['2026-11-30', 1, false], ['2026-12-01', 10, false], ['2026-12-23', 100, false], ['2026-12-10', 1_000, true]] as [$fecha, $valor, $anulado]) {
            $factura->abonos()->create([
                'user_id' => $user->id, 'fecha' => $fecha, 'valor' => $valor, 'medio' => 'efectivo', 'clave' => Str::uuid(),
                ...($anulado ? ['anulado_en' => now(), 'anulado_por' => $user->id, 'motivo_anulacion' => 'Prueba'] : []),
            ]);
        }

        $this->actingAs($user)->get('/panel')->assertInertia(fn (Assert $page) => $page->component('Panel')
            ->where('hoy', 'Miércoles, 23 de diciembre de 2026')
            ->where('recaudo', ['mes' => 'diciembre', 'total' => 110, 'abonos' => 2])
            ->where('total', 99_889)->where('vencido', 0));
    }

    public function test_sin_deudas_muestra_ceros(): void
    {
        $this->actingAs(User::factory()->create())->get('/panel')->assertInertia(fn (Assert $page) => $page
            ->where('total', 0)->where('recaudo.total', 0)->has('deudores', 0));
    }
}
