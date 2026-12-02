<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use App\Models\User;
use App\Enums\Role;
use App\Models\Localidad;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Cliente>
 */
class ClienteFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {

        $localidad = Localidad::inRandomOrder()->first();
       return [
        'user_id' => User::factory()->state(['role' => Role::Cliente]),
        'telefono' => fake()->phoneNumber(),
        'domicilio_calle' => fake()->streetName(),
        'domicilio_numero' => (string) fake()->buildingNumber(),
        'localidad_id' => $localidad->id,
        'domicilio_codigo_postal' => $localidad->codigo_postal ?? fake()->numerify('####'),
    ];
    }
}
