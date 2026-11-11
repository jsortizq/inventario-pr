<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'cedula' => 987654321,
            'nombre' => 'Admin',
            'usuario' => 'prueba123',
            'contrasena' => 'prueba123',
            'role' => 'admin',
        ]);

        User::create([
            'cedula' => 123456789,
            'nombre' => 'Usuario Base',
            'usuario' => 'usuario',
            'contrasena' => 'usuario',
            'role' => 'usuario',
        ]);
    }
}
