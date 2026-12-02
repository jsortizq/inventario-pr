<?php

namespace Tests\Feature;

use App\Models\Producto;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PermisosTest extends TestCase
{
    use RefreshDatabase;

    public function test_usuario_normal_no_puede_gestionar_productos_ni_usuarios(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $producto = Producto::factory()->create();

        $this->postJson('/api/productos', Producto::factory()->raw())->assertForbidden();
        $this->putJson("/api/productos/{$producto->id}", ['precio_venta' => 1])->assertForbidden();
        $this->deleteJson("/api/productos/{$producto->id}")->assertForbidden();
        $this->getJson('/api/usuarios')->assertForbidden();
        $this->getJson('/api/ventas-eliminadas')->assertForbidden();
    }

    public function test_usuario_normal_si_puede_vender_y_consultar(): void
    {
        Sanctum::actingAs(User::factory()->create());
        Producto::factory()->create();

        $this->getJson('/api/productos')->assertOk();
        $this->getJson('/api/productos/disponibles')->assertOk();
        $this->getJson('/api/caja/resumen')->assertOk();
    }

    public function test_admin_crea_producto_con_validacion(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson('/api/productos', ['nombre' => 'Arroz'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['categoria', 'precio_compra', 'precio_venta', 'stock_unidades', 'unidades_por_caja']);

        $this->postJson('/api/productos', Producto::factory()->raw(['nombre' => 'Arroz 500 g']))
            ->assertCreated();

        $this->assertDatabaseHas('productos', ['nombre' => 'Arroz 500 g']);
    }

    public function test_eliminar_producto_es_borrado_logico(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());
        $producto = Producto::factory()->create();

        $this->deleteJson("/api/productos/{$producto->id}")->assertSuccessful();

        $this->assertSoftDeleted('productos', ['id' => $producto->id]);
    }
}
