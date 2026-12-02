<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected static ?string $password;

    public function definition(): array
    {
        return [
            'cedula' => fake()->unique()->numberBetween(10000000, 1999999999),
            'nombre' => fake()->name(),
            'usuario' => fake()->unique()->userName(),
            'contrasena' => static::$password ??= Hash::make('password'),
            'role' => 'usuario',
            'remember_token' => Str::random(10),
        ];
    }

    public function admin(): static
    {
        return $this->state(fn () => ['role' => 'admin']);
    }
}
