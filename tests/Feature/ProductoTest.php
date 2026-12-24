<?php

namespace Tests\Feature;

use App\Models\FacturaLinea;
use App\Models\Producto;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ProductoTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->actingAs(User::factory()->create());
    }

    private function datos(array $cambios = []): array
    {
        return [...['codigo' => 'PAN-1', 'nombre' => 'Panela', 'unidad' => 'Unidad', 'precio' => 4_500], ...$cambios];
    }

    public function test_crea_edita_y_no_repite_codigo_aunque_cambien_las_mayusculas(): void
    {
        $this->post('/productos', $this->datos(['codigo' => 'pan-1']))->assertRedirect('/productos')->assertSessionHasNoErrors();
        $this->post('/productos', $this->datos(['codigo' => 'Pan-1']))->assertSessionHasErrors('codigo');

        $producto = Producto::sole();
        $this->put("/productos/{$producto->id}", $this->datos(['precio' => 4_800]))->assertSessionHasNoErrors();

        $this->assertSame(['PAN-1', 4_800], [$producto->fresh()->codigo, $producto->fresh()->precio]);
    }

    #[DataProvider('invalidos')]
    public function test_rechaza_datos_invalidos(string $campo, mixed $valor): void
    {
        $this->post('/productos', $this->datos([$campo => $valor]))->assertSessionHasErrors($campo);
        $this->assertDatabaseCount('productos', 0);
    }

    public static function invalidos(): array
    {
        return [
            ['codigo', ''], ['codigo', 'PAN 1'], ['nombre', ''], ['unidad', ''], ['unidad', 'Costalado'],
            ['precio', ''], ['precio', 0], ['precio', -1], ['precio', '10.5'],
        ];
    }

    public function test_solo_se_borra_un_producto_que_nunca_se_facturo(): void
    {
        $this->seed(DatabaseSeeder::class);
        $usado = Producto::where('codigo', 'GAL-SUR')->sole();
        $libre = Producto::where('codigo', 'ACE-1L')->sole();

        $this->delete("/productos/{$usado->id}")->assertSessionHasErrors('borrar');
        $this->delete("/productos/{$libre->id}")->assertSessionHasNoErrors();

        $this->assertModelExists($usado);
        $this->assertModelMissing($libre);
    }

    public function test_cambiar_o_desactivar_un_producto_no_toca_las_facturas_emitidas(): void
    {
        $this->seed(DatabaseSeeder::class);
        $producto = Producto::where('codigo', 'GAL-SUR')->sole();
        $lineas = fn () => FacturaLinea::where('producto_id', $producto->id)->get(['descripcion', 'precio_unitario', 'cantidad'])->toArray();
        $antes = $lineas();

        $this->put("/productos/{$producto->id}", $this->datos(['nombre' => 'Otro nombre', 'precio' => 99_000]));
        $this->put("/productos/{$producto->id}/estado", ['activo' => false]);

        $this->assertFalse($producto->fresh()->activo);
        $this->assertNotEmpty($antes);
        $this->assertSame($antes, $lineas());
    }
}
