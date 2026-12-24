<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Producto extends Model
{
    public const UNIDADES = ['Unidad', 'Bolsa', 'Botella', 'Bulto', 'Caja', 'Canasta', 'Frasco', 'Lata', 'Paquete'];

    protected $fillable = ['codigo', 'nombre', 'unidad', 'precio', 'activo'];

    protected function casts(): array
    {
        return ['precio' => 'integer', 'activo' => 'boolean'];
    }

    public function lineas(): HasMany
    {
        return $this->hasMany(FacturaLinea::class);
    }
}
