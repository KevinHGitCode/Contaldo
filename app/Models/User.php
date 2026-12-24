<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory;

    public const ROLES = ['admin', 'cobrador'];

    protected $fillable = ['name', 'email', 'password', 'rol', 'activo'];

    protected $attributes = ['activo' => true];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return ['password' => 'hashed', 'activo' => 'boolean'];
    }

    public function esAdmin(): bool
    {
        return $this->rol === 'admin';
    }
}
