<?php

namespace Database\Seeders;

use App\Models\Cliente;
use App\Models\Factura;
use App\Models\Producto;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/** Empresa, personas y cifras inventadas. Las fechas se cuentan hacia atrás desde hoy. */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $laura = User::create(['name' => 'Laura Mejía', 'email' => 'laura@contaldo.test', 'password' => 'contaldo', 'rol' => 'admin']);
        $andres = User::create(['name' => 'Andrés Rojas', 'email' => 'andres@contaldo.test', 'password' => 'contaldo', 'rol' => 'cobrador']);

        $productos = [];
        foreach ([
            ['ACE-1L', 'Aceite 1 L', 'Botella', 11500, true],
            ['ARR-500', 'Arroz 500 g', 'Bolsa', 3000, true],
            ['ATU-170', 'Atún 170 g', 'Lata', 6200, true],
            ['AZU-1K', 'Azúcar 1 kg', 'Bolsa', 4600, true],
            ['CHO-500', 'Chocolate de mesa 500 g', 'Caja', 9800, true],
            ['GAL-SUR', 'Galletas surtidas', 'Paquete', 10000, true],
            ['GAS-12', 'Gaseosa surtida x 12', 'Paquete', 26000, true],
            ['PAS-250', 'Pasta 250 g', 'Bolsa', 2500, true],
            ['SAL-1K', 'Sal 1 kg', 'Bolsa', 2200, false],
        ] as [$codigo, $nombre, $unidad, $precio, $activo]) {
            $productos[$codigo] = Producto::create(compact('codigo', 'nombre', 'unidad', 'precio', 'activo'));
        }

        $clientes = [];
        foreach ([
            'la45' => ['900555014-1', 'Autoservicio La 45', '300 555 0145', 'Itagüí', 4_000_000, 30],
            'esquina' => ['71555302', 'Granero La Esquina', '300 555 0171', 'Bello', 2_000_000, 30],
            'sanluis' => ['98555120', 'Minimercado San Luis', '300 555 0198', 'Medellín', 1_200_000, 30],
            'pinos' => ['43555877', 'Rapitienda Los Pinos', '300 555 0143', 'Envigado', 1_500_000, 30],
            'vecino' => ['900555230-7', 'Supermercado El Vecino', '300 555 0123', 'Medellín', 3_000_000, 30],
            'ramiro' => ['70555641', 'Tienda Don Ramiro', '300 555 0170', 'Bello', 800_000, 15],
            'gloria' => ['32555418', 'Tienda Doña Gloria', '300 555 0132', 'Medellín', 2_000_000, 15],
            'porvenir' => ['21555093', 'Tienda El Porvenir', '300 555 0121', 'Sabaneta', 500_000, 15],
            'marta' => ['43555206', 'Tienda Marta', '300 555 0106', 'Itagüí', 800_000, 15],
        ] as $clave => [$documento, $nombre, $telefono, $ciudad, $cupo, $plazo_dias]) {
            $clientes[$clave] = Cliente::create([
                ...compact('documento', 'nombre', 'telefono', 'ciudad', 'cupo', 'plazo_dias'),
                'activo' => $clave !== 'porvenir',
            ]);
        }

        // consecutivo => [cliente, emitida hace N días, total]
        foreach ([
            109 => ['gloria', 117, 360_000],
            116 => ['pinos', 96, 410_000],
            118 => ['gloria', 89, 800_000],
            121 => ['esquina', 75, 780_000],
            126 => ['gloria', 58, 480_000],
            129 => ['la45', 52, 850_000],
            131 => ['vecino', 42, 640_000],
            132 => ['ramiro', 33, 800_000],
            133 => ['vecino', 30, 200_000],
            134 => ['gloria', 28, 420_000],
            135 => ['marta', 20, 70_000],
            137 => ['esquina', 14, 450_000],
            138 => ['la45', 13, 2_100_000],
            139 => ['vecino', 9, 1_800_000],
            140 => ['sanluis', 8, 1_260_000],
            141 => ['pinos', 6, 920_000],
            142 => ['marta', 5, 380_000],
        ] as $id => [$cliente, $hace, $total]) {
            $emision = today()->subDays($hace);
            $anulada = $id === 133;

            $factura = Factura::create([
                'id' => $id,
                'cliente_id' => $clientes[$cliente]->id,
                'user_id' => $laura->id,
                'fecha_emision' => $emision,
                'fecha_vencimiento' => $emision->copy()->addDays($clientes[$cliente]->plazo_dias),
                'total' => $total,
                'anulada_en' => $anulada ? $emision->copy()->setTime(16, 20) : null,
                'anulada_por' => $anulada ? $laura->id : null,
                'motivo_anulacion' => $anulada ? 'Se facturó dos veces el mismo pedido' : null,
            ]);

            // Dos líneas que suman exactamente el total (todos son múltiplos de 10.000).
            $galletas = intdiv($total, 20_000);
            foreach (['GAL-SUR' => $galletas, 'PAS-250' => intdiv($total - $galletas * 10_000, 2_500)] as $codigo => $cantidad) {
                $factura->lineas()->create([
                    'producto_id' => $productos[$codigo]->id,
                    'codigo' => $codigo,
                    'descripcion' => $productos[$codigo]->nombre,
                    'unidad' => $productos[$codigo]->unidad,
                    'precio_unitario' => $productos[$codigo]->precio,
                    'cantidad' => $cantidad,
                ]);
            }
        }

        // consecutivo => [factura, quién, hace N días, valor, medio]
        foreach ([
            35 => [109, $laura, 104, 360_000, 'transferencia'],
            38 => [118, $andres, 82, 50_000, 'efectivo'],
            40 => [118, $andres, 79, 150_000, 'efectivo'],
            51 => [132, $andres, 10, 300_000, 'efectivo'],
            56 => [134, $andres, 1, 100_000, 'efectivo'],
        ] as $id => [$factura, $quien, $hace, $valor, $medio]) {
            $anulado = $id === 38;

            Factura::findOrFail($factura)->abonos()->create([
                'id' => $id,
                'user_id' => $quien->id,
                'fecha' => today()->subDays($hace),
                'valor' => $valor,
                'medio' => $medio,
                'clave' => Str::uuid(),
                'anulado_en' => $anulado ? today()->subDays($hace - 1)->setTime(8, 15) : null,
                'anulado_por' => $anulado ? $laura->id : null,
                'motivo_anulacion' => $anulado ? 'Se registró a la tienda equivocada' : null,
            ]);
        }
    }
}
