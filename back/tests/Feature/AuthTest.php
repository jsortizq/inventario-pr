<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_con_credenciales_validas_devuelve_token_y_rol(): void
    {
        $user = User::factory()->admin()->create(['usuario' => 'admin']);

        $this->postJson('/api/auth/login', ['usuario' => 'admin', 'contrasena' => 'password'])
            ->assertOk()
            ->assertJsonStructure(['token', 'user' => ['id', 'usuario', 'nombre', 'role']])
            ->assertJsonPath('user.role', 'admin')
            ->assertJsonPath('user.id', $user->id);
    }

    public function test_login_con_contrasena_incorrecta_responde_401(): void
    {
        User::factory()->create(['usuario' => 'cajero']);

        $this->postJson('/api/auth/login', ['usuario' => 'cajero', 'contrasena' => 'otra'])
            ->assertUnauthorized()
            ->assertJsonMissingPath('token');
    }

    public function test_rutas_protegidas_exigen_token(): void
    {
        $this->getJson('/api/productos')->assertUnauthorized();
        $this->postJson('/api/ventas', [])->assertUnauthorized();
    }

    public function test_logout_revoca_el_token(): void
    {
        User::factory()->create(['usuario' => 'cajero']);
        $token = $this->postJson('/api/auth/login', ['usuario' => 'cajero', 'contrasena' => 'password'])->json('token');

        $this->withToken($token)->postJson('/api/auth/logout')->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }
}
