<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Abono extends Model
{
    public const MEDIOS = ['efectivo', 'transferencia', 'otro'];

    protected $guarded = [];

    protected function casts(): array
    {
        return ['fecha' => 'date', 'valor' => 'integer', 'anulado_en' => 'datetime'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function factura(): BelongsTo
    {
        return $this->belongsTo(Factura::class);
    }

    public function anuladoPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'anulado_por');
    }

    /** Lo que muestran las listas y el comprobante. Requiere la relación user. */
    public function resumen(): array
    {
        return [
            'id' => $this->id,
            'numero' => $this->numero,
            'fecha' => $this->fecha->toDateString(),
            'medio' => $this->medio,
            'registro' => $this->user->name,
            'valor' => $this->valor,
            'anulado' => $this->anulado_en !== null,
        ];
    }

    protected function numero(): Attribute
    {
        return Attribute::get(fn (): string => sprintf('AB-%06d', $this->id));
    }
}
