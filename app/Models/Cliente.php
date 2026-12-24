<?php

namespace App\Models;

use App\Support\Formato;
use Database\Factories\ClienteFactory;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Support\Facades\DB;

class Cliente extends Model
{
    /** @use HasFactory<ClienteFactory> */
    use HasFactory;

    /** Lo que se copia en cada factura. */
    public const DATOS = ['nombre', 'documento', 'telefono', 'ciudad'];

    protected $fillable = ['documento', 'nombre', 'telefono', 'ciudad', 'cupo', 'plazo_dias', 'activo'];

    protected function casts(): array
    {
        return [
            'cupo' => 'integer', 'plazo_dias' => 'integer', 'activo' => 'boolean',
            'saldo' => 'integer', 'vencido' => 'integer', 'mora' => 'integer',
        ];
    }

    public function facturas(): HasMany
    {
        return $this->hasMany(Factura::class);
    }

    public function abonos(): HasManyThrough
    {
        return $this->hasManyThrough(Abono::class, Factura::class);
    }

    /** Agrega saldo, vencido, mora (días de la deuda más antigua) y el saldo repartido por edades. */
    #[Scope]
    protected function conCartera(Builder $query): void
    {
        $hoy = today()->toDateString();

        $cartera = DB::query()
            ->fromSub(Factura::query()->conSaldo(), 'f')
            ->groupBy('cliente_id')
            ->select('cliente_id')
            ->selectRaw('SUM(saldo) AS saldo')
            ->selectRaw('SUM(IF(fecha_vencimiento < ?, saldo, 0)) AS vencido', [$hoy])
            ->selectRaw('MAX(IF(saldo > 0, GREATEST(DATEDIFF(?, fecha_vencimiento), 0), 0)) AS mora', [$hoy]);

        foreach (array_values(Factura::EDADES) as $i => [$desde, $hasta]) {
            $cartera->selectRaw("SUM(IF(DATEDIFF(?, fecha_vencimiento) BETWEEN ? AND ?, saldo, 0)) AS edad_{$i}", [$hoy, $desde, $hasta]);
            $query->selectRaw("COALESCE(cartera.edad_{$i}, 0) AS edad_{$i}");
        }

        $query->leftJoinSub($cartera, 'cartera', 'cartera.cliente_id', '=', 'clientes.id')
            ->addSelect('clientes.*')
            ->selectRaw('COALESCE(cartera.saldo, 0) AS saldo, COALESCE(cartera.vencido, 0) AS vencido, COALESCE(cartera.mora, 0) AS mora');
    }

    /** Mensaje de cobro con las facturas vencidas, la más vieja primero. Null si no hay nada vencido. */
    public function recordatorio(): ?string
    {
        $vencidas = $this->facturas()->conSaldo()->where('fecha_vencimiento', '<', today()->toDateString())
            ->orderBy('fecha_vencimiento')->orderBy('id')->get()->where('saldo', '>', 0);

        if ($vencidas->isEmpty()) {
            return null;
        }

        $pesos = Formato::pesos(...);

        return implode("\n", [
            "Hola, {$this->nombre}. Le escribimos de ".Empresa::actual()->nombre.'.',
            '',
            $vencidas->count() === 1 ? 'Tiene esta factura vencida:' : 'Tiene estas facturas vencidas:',
            ...$vencidas->map(fn (Factura $f) => "{$f->numero}, venció el {$f->fecha_vencimiento->format('d/m/Y')} (".($f->mora === 1 ? '1 día' : "{$f->mora} días")."): {$pesos($f->saldo)}"),
            '',
            "Total vencido: {$pesos($vencidas->sum('saldo'))}",
            '',
            '¿Cuándo podemos pasar por el abono? Gracias.',
        ]);
    }

    /** Requiere conCartera(). En el orden de Factura::EDADES. */
    protected function edades(): Attribute
    {
        return Attribute::get(fn (): array => array_map(fn (int $i): int => (int) $this->{"edad_{$i}"}, array_keys(array_values(Factura::EDADES))));
    }

    /** Requiere conCartera(). Nunca es negativo: el sobrecupo se muestra en 0 (RN-15). */
    protected function disponible(): Attribute
    {
        return Attribute::get(fn (): int => max($this->cupo - $this->saldo, 0));
    }
}
