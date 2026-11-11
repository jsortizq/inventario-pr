<?php

namespace Database\Seeders;

use App\Models\Producto;
use Illuminate\Database\Seeder;

class ProductoSeeder extends Seeder
{
    public function run(): void
    {
        $productos = [
            ['nombre' => 'Arroz', 'categoria' => 'Granos', 'precio_compra' => 2500, 'precio_venta' => 3500, 'stock_unidades' => 50, 'unidades_por_caja' => 10],
            ['nombre' => 'Frijol', 'categoria' => 'Granos', 'precio_compra' => 3000, 'precio_venta' => 4200, 'stock_unidades' => 40, 'unidades_por_caja' => 10],
            ['nombre' => 'Aceite', 'categoria' => 'Despensa', 'precio_compra' => 8000, 'precio_venta' => 11000, 'stock_unidades' => 20, 'unidades_por_caja' => 6],
            ['nombre' => 'Azúcar', 'categoria' => 'Despensa', 'precio_compra' => 2000, 'precio_venta' => 2800, 'stock_unidades' => 3, 'unidades_por_caja' => 12],
            ['nombre' => 'Sal', 'categoria' => 'Despensa', 'precio_compra' => 1000, 'precio_venta' => 1500, 'stock_unidades' => 2, 'unidades_por_caja' => 20],
            ['nombre' => 'Pasta', 'categoria' => 'Despensa', 'precio_compra' => 1500, 'precio_venta' => 2200, 'stock_unidades' => 4, 'unidades_por_caja' => 15],
            ['nombre' => 'Leche', 'categoria' => 'Lácteos', 'precio_compra' => 4000, 'precio_venta' => 5500, 'stock_unidades' => 1, 'unidades_por_caja' => 6],
            ['nombre' => 'Huevos', 'categoria' => 'Lácteos', 'precio_compra' => 12000, 'precio_venta' => 16000, 'stock_unidades' => 15, 'unidades_por_caja' => 12],
        ];

        foreach ($productos as $p) {
            Producto::create($p);
        }
    }
}
