<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Quien vende. Hay una sola fila, creada por la migración. */
class Empresa extends Model
{
    public const DATOS = ['nombre', 'nit', 'direccion', 'ciudad', 'telefono'];

    protected $fillable = self::DATOS;

    public static function actual(): self
    {
        return self::query()->oldest('id')->firstOrFail();
    }

    public function datos(): array
    {
        return $this->only(self::DATOS);
    }
}
