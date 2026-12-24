<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Factura extends Model
{
    /** Días de mora de cada edad de la cartera, desde y hasta (RN-12). Lo que vence hoy está al día. */
    public const EDADES = ['al-dia' => [-100_000, 0], '1-30' => [1, 30], '31-60' => [31, 60], 'mas-60' => [61, 100_000]];

    protected $guarded = [];

    /** Copia los datos de la empresa y del cliente al emitir, para que un cambio futuro no altere esta factura (RN-23). */
    protected static function booted(): void
    {
        static::creating(function (Factura $factura) {
            $factura->emisor ??= Empresa::actual()->datos();
            $factura->receptor ??= $factura->cliente->only(Cliente::DATOS);
        });
    }

    protected function casts(): array
    {
        return [
            'fecha_emision' => 'date', 'fecha_vencimiento' => 'date', 'anulada_en' => 'datetime',
            'total' => 'integer', 'saldo' => 'integer', 'emisor' => 'array', 'receptor' => 'array',
        ];
    }

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function anuladaPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'anulada_por');
    }

    public function lineas(): HasMany
    {
        return $this->hasMany(FacturaLinea::class);
    }

    public function abonos(): HasMany
    {
        return $this->hasMany(Abono::class);
    }

    /** Único lugar donde se calcula el saldo: total menos abonos vigentes; 0 si está anulada (RN-03). */
    #[Scope]
    protected function conSaldo(Builder $query): void
    {
        $query->select('facturas.*')->selectRaw(
            'IF(anulada_en IS NOT NULL, 0, CAST(total AS SIGNED) - COALESCE((
                SELECT SUM(valor) FROM abonos WHERE abonos.factura_id = facturas.id AND abonos.anulado_en IS NULL
            ), 0)) AS saldo'
        );
    }

    /** Lo que muestran las listas. Requiere conSaldo(). */
    public function resumen(): array
    {
        return [
            'id' => $this->id,
            'numero' => $this->numero,
            'emitida' => $this->fecha_emision->toDateString(),
            'vence' => $this->fecha_vencimiento->toDateString(),
            'estado' => $this->estado,
            'mora' => $this->mora,
            'total' => $this->total,
            'saldo' => $this->saldo,
        ];
    }

    protected function numero(): Attribute
    {
        return Attribute::get(fn (): string => sprintf('FC-%06d', $this->id));
    }

    /** Requiere conSaldo(). La que vence hoy está al día (RN-12). */
    protected function mora(): Attribute
    {
        return Attribute::get(fn (): int => $this->saldo > 0
            ? max((int) $this->fecha_vencimiento->diffInDays(today()), 0)
            : 0);
    }

    /** Requiere conSaldo(). */
    protected function estado(): Attribute
    {
        return Attribute::get(fn (): string => match (true) {
            $this->anulada_en !== null => 'anulada',
            $this->saldo === 0 => 'pagada',
            $this->saldo < $this->total => 'parcial',
            default => 'pendiente',
        });
    }
}
