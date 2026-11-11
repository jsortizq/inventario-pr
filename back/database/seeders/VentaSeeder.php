<?php

namespace Database\Seeders;

use App\Models\Venta;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class VentaSeeder extends Seeder
{
    public function run(): void
    {
        Venta::create([
            'producto_id' => 1,
            'producto_nombre' => 'Arroz',
            'tipo' => 'unidad',
            'cantidad' => 3,
            'total' => 10500,
            'fecha' => Carbon::today(),
        ]);

        Venta::create([
            'producto_id' => 3,
            'producto_nombre' => 'Aceite',
            'tipo' => 'caja',
            'cantidad' => 1,
            'total' => 8000,
            'fecha' => Carbon::today(),
        ]);
    }
}
