<?php

namespace App\Actions;

use App\Models\Abono;
use App\Models\Factura;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RegistrarAbono
{
    /** @param array{valor: int, fecha: string, medio: string, clave: string} $datos */
    public function __invoke(int $factura, array $datos, User $user): Abono
    {
        return DB::transaction(function () use ($factura, $datos, $user) {
            // El bloqueo va antes de leer el saldo: dos abonos a la vez no pueden pasarse de lo que se debe (RN-04).
            Factura::query()->lockForUpdate()->findOrFail($factura);
            $factura = Factura::query()->conSaldo()->findOrFail($factura);

            // La misma clave es el mismo formulario enviado dos veces: se devuelve el abono que ya existe.
            if ($previo = Abono::firstWhere('clave', $datos['clave'])) {
                if ($previo->factura_id === $factura->id && $previo->valor === (int) $datos['valor'] && $previo->anulado_en === null) {
                    return $previo;
                }

                $this->rechazar('clave', "Este formulario ya registró el abono {$previo->numero}. Ábrelo de nuevo para registrar otro.");
            }

            if ($factura->anulada_en !== null) {
                $this->rechazar('valor', 'Esta factura está anulada: no recibe abonos.');
            }

            if ($datos['valor'] > $factura->saldo) {
                $this->rechazar('valor', $factura->saldo > 0
                    ? 'No puede superar el saldo, que es de $ '.number_format($factura->saldo, 0, ',', '.').'.'
                    : 'Esta factura ya está pagada.');
            }

            return $factura->abonos()->create([...$datos, 'user_id' => $user->id]);
        });
    }

    private function rechazar(string $campo, string $mensaje): never
    {
        throw ValidationException::withMessages([$campo => $mensaje]);
    }
}
