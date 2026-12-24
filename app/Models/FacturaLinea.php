<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FacturaLinea extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['precio_unitario' => 'integer', 'cantidad' => 'integer'];
    }
}
