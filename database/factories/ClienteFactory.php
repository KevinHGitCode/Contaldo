<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ClienteFactory extends Factory
{
    public function definition(): array
    {
        return [
            'documento' => (string) fake()->unique()->numberBetween(10_000_000, 99_999_999),
            'nombre' => 'Tienda '.fake()->lastName(),
            'cupo' => 1_000_000,
            'plazo_dias' => 15,
        ];
    }
}
