<?php

namespace Tests\Feature;

use App\Models\Producto;
use App\Models\User;
use App\Models\Venta;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class VentasTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Sanctum::actingAs(User::factory()->create());
    }

    public function test_venta_por_unidad_descuenta_stock_y_calcula_total(): void
    {
        $producto = Producto::factory()->create(['precio_venta' => 2800, 'stock_unidades' => 10]);

        $this->postJson('/api/ventas', ['ventas' => [
            ['producto_id' => $producto->id, 'tipo' => 'unidad', 'cantidad' => 3],
        ]])->assertCreated()->assertJsonPath('0.total', '8400.00');

        $this->assertSame(7, $producto->fresh()->stock_unidades);
    }

    public function test_venta_por_caja_multiplica_por_unidades_por_caja(): void
    {
        $producto = Producto::factory()->create(['precio_venta' => 1000, 'stock_unidades' => 30, 'unidades_por_caja' => 12]);

        $this->postJson('/api/ventas', ['ventas' => [
            ['producto_id' => $producto->id, 'tipo' => 'caja', 'cantidad' => 2],
        ]])->assertCreated()->assertJsonPath('0.total', '24000.00');

        $this->assertSame(6, $producto->fresh()->stock_unidades);
    }

    public function test_stock_insuficiente_revierte_toda_la_transaccion(): void
    {
        $conStock = Producto::factory()->create(['stock_unidades' => 10]);
        $sinStock = Producto::factory()->create(['stock_unidades' => 1]);

        $this->postJson('/api/ventas', ['ventas' => [
            ['producto_id' => $conStock->id, 'tipo' => 'unidad', 'cantidad' => 5],
            ['producto_id' => $sinStock->id, 'tipo' => 'unidad', 'cantidad' => 2],
        ]])->assertUnprocessable();

        // Ninguna venta queda registrada y el primer producto conserva su stock.
        $this->assertDatabaseCount('ventas', 0);
        $this->assertSame(10, $conStock->fresh()->stock_unidades);
        $this->assertSame(1, $sinStock->fresh()->stock_unidades);
    }

    public function test_validaciones_de_la_venta(): void
    {
        $this->postJson('/api/ventas', ['ventas' => [
            ['producto_id' => 999, 'tipo' => 'paquete', 'cantidad' => 0],
        ]])->assertUnprocessable()
            ->assertJsonValidationErrors(['ventas.0.producto_id', 'ventas.0.tipo', 'ventas.0.cantidad']);
    }

    public function test_eliminar_venta_devuelve_stock_y_deja_auditoria(): void
    {
        $admin = User::factory()->admin()->create();
        Sanctum::actingAs($admin);
        $producto = Producto::factory()->create(['stock_unidades' => 24, 'unidades_por_caja' => 12]);

        $this->postJson('/api/ventas', ['ventas' => [
            ['producto_id' => $producto->id, 'tipo' => 'caja', 'cantidad' => 1],
        ]])->assertCreated();
        $venta = Venta::first();

        $this->deleteJson("/api/ventas/{$venta->id}", ['motivo' => 'Error del cajero'])
            ->assertOk()
            ->assertJsonPath('unidades_devueltas', 12);

        $this->assertSame(24, $producto->fresh()->stock_unidades);
        $this->assertDatabaseMissing('ventas', ['id' => $venta->id]);
        $this->assertDatabaseHas('ventas_eliminadas', [
            'venta_original_id' => $venta->id,
            'eliminado_por' => $admin->id,
            'motivo' => 'Error del cajero',
        ]);
    }

    public function test_eliminar_venta_exige_motivo(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());
        $producto = Producto::factory()->create();
        $this->postJson('/api/ventas', ['ventas' => [['producto_id' => $producto->id, 'tipo' => 'unidad', 'cantidad' => 1]]]);

        $this->deleteJson('/api/ventas/' . Venta::first()->id, [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['motivo']);
    }
}
