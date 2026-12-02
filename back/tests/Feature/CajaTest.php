<?php

namespace Tests\Feature;

use App\Models\Gasto;
use App\Models\Producto;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CajaTest extends TestCase
{
    use RefreshDatabase;

    public function test_resumen_de_caja_calcula_ventas_gastos_y_ganancia(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $producto = Producto::factory()->create(['precio_compra' => 2000, 'precio_venta' => 3000, 'stock_unidades' => 50]);

        $this->postJson('/api/caja/editarBase', ['base' => 100000])->assertCreated();
        $this->postJson('/api/ventas', ['ventas' => [['producto_id' => $producto->id, 'tipo' => 'unidad', 'cantidad' => 10]]]);
        Gasto::create(['concepto' => 'Bolsas', 'monto' => 5000, 'fecha' => today()]);

        $this->getJson('/api/caja/resumen')
            ->assertOk()
            ->assertJsonPath('caja_base', 100000)
            ->assertJsonPath('total_ventas', 30000)
            ->assertJsonPath('total_gastos', 5000)
            ->assertJsonPath('caja_actual', 125000)      // base + ventas - gastos
            ->assertJsonPath('ganancia_neta', 5000);     // ventas - costo (20.000) - gastos
    }

    public function test_base_de_caja_no_acepta_negativos(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/caja/editarBase', ['base' => -1])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['base']);
    }
}
