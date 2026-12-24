<?php

namespace App\Actions;

use App\Models\Cliente;
use App\Models\Factura;
use App\Models\Producto;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class EmitirFactura
{
    /** @param array{cliente_id: int, fecha_vencimiento: string, confirma_mora?: bool, lineas: list<array{producto_id: int, cantidad: int}>} $datos */
    public function __invoke(array $datos, User $user): Factura
    {
        return DB::transaction(function () use ($datos, $user) {
            // El bloqueo va antes de leer el saldo: dos facturas a la vez no pueden gastar el mismo cupo (RN-13).
            Cliente::query()->lockForUpdate()->findOrFail($datos['cliente_id']);
            $cliente = Cliente::query()->conCartera()->findOrFail($datos['cliente_id']);

            $productos = Producto::query()->whereKey(array_column($datos['lineas'], 'producto_id'))->where('activo', true)->get()->keyBy('id');

            if (! $cliente->activo) {
                $this->rechazar('cliente_id', 'Este cliente está inactivo: puede abonar, pero no recibir facturas.');
            }

            if ($productos->count() !== count($datos['lineas'])) {
                $this->rechazar('lineas', 'Uno de los productos ya no está activo. Quítalo para continuar.');
            }

            $total = array_sum(array_map(fn (array $l): int => $productos[$l['producto_id']]->precio * $l['cantidad'], $datos['lineas']));

            if ($total > $cliente->disponible) {
                $this->rechazar('total', $cliente->disponible > 0
                    ? 'Supera el cupo disponible, que es de $ '.number_format($cliente->disponible, 0, ',', '.').'.'
                    : 'Este cliente no tiene cupo disponible.');
            }

            if ($cliente->vencido > 0 && ! ($datos['confirma_mora'] ?? false)) {
                $this->rechazar('confirma_mora', 'Tiene deuda vencida. Confirma que quieres facturarle.');
            }

            $factura = $cliente->facturas()->create([
                'user_id' => $user->id,
                'fecha_emision' => today(),
                'fecha_vencimiento' => $datos['fecha_vencimiento'],
                'total' => $total,
            ]);

            // Copia los datos del producto para que un cambio futuro del producto no altere esta factura (RN-09).
            $factura->lineas()->createMany(array_map(fn (array $l): array => [
                'producto_id' => $l['producto_id'],
                'codigo' => $productos[$l['producto_id']]->codigo,
                'descripcion' => $productos[$l['producto_id']]->nombre,
                'unidad' => $productos[$l['producto_id']]->unidad,
                'precio_unitario' => $productos[$l['producto_id']]->precio,
                'cantidad' => $l['cantidad'],
            ], $datos['lineas']));

            return $factura;
        });
    }

    private function rechazar(string $campo, string $mensaje): never
    {
        throw ValidationException::withMessages([$campo => $mensaje]);
    }
}
