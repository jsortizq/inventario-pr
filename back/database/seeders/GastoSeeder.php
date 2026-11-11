<?php

namespace Database\Seeders;

use App\Models\Gasto;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class GastoSeeder extends Seeder
{
    public function run(): void
    {
        Gasto::create([
            'concepto' => 'Arriendo local',
            'monto' => 200000,
            'fecha' => Carbon::today(),
        ]);

        Gasto::create([
            'concepto' => 'Servicios públicos',
            'monto' => 50000,
            'fecha' => Carbon::today(),
        ]);

        Gasto::create([
            'concepto' => 'Transporte',
            'monto' => 15000,
            'fecha' => Carbon::today(),
        ]);
    }
}
