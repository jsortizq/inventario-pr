<?php

namespace Database\Factories;

use App\Models\Producto;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Producto>
 */
class ProductoFactory extends Factory
{
    protected $model = Producto::class;

    public function definition(): array
    {
        $compra = fake()->numberBetween(1000, 20000);

        return [
            'nombre' => fake()->unique()->words(2, true),
            'categoria' => fake()->randomElement(['Granos', 'Lácteos', 'Aseo', 'Bebidas']),
            'precio_compra' => $compra,
            'precio_venta' => round($compra * 1.3),
            'stock_unidades' => 100,
            'unidades_por_caja' => 12,
        ];
    }
}
