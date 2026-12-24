<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class UsuarioTest extends TestCase
{
    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = User::factory()->create()->refresh();
    }

    private function datos(array $cambios = []): array
    {
        return ['name' => 'Camila Ruiz', 'email' => 'camila@contaldo.test', 'rol' => 'cobrador', 'password' => 'clave-larga', ...$cambios];
    }

    public function test_crea_un_usuario_que_puede_ingresar(): void
    {
        $this->actingAs($this->admin)->post('/usuarios', $this->datos())->assertRedirect('/usuarios');
        $this->post('/salir')->assertRedirect('/ingreso');
        $this->assertGuest();

        $this->post('/ingreso', ['email' => 'camila@contaldo.test', 'password' => 'clave-larga'])->assertRedirect('/inicio');
        $this->assertAuthenticatedAs(User::where('email', 'camila@contaldo.test')->sole());
    }

    public function test_valida_correo_rol_y_contrasena(): void
    {
        $this->actingAs($this->admin)
            ->post('/usuarios', $this->datos(['email' => $this->admin->email, 'rol' => 'jefe', 'password' => 'corta']))
            ->assertSessionHasErrors(['email' => 'Ya hay un usuario con este correo.', 'rol', 'password']);
    }

    public function test_editar_sin_contrasena_conserva_la_anterior(): void
    {
        $otro = User::factory()->cobrador()->create();
        $this->actingAs($this->admin)->put("/usuarios/{$otro->id}", $this->datos(['rol' => 'admin', 'password' => '']))->assertSessionHasNoErrors();

        $otro->refresh();
        $this->assertSame(['Camila Ruiz', 'admin'], [$otro->name, $otro->rol]);
        $this->assertTrue(Hash::check('secreta', $otro->password));
    }

    public function test_nadie_se_quita_su_propio_acceso(): void
    {
        $this->actingAs($this->admin)->put("/usuarios/{$this->admin->id}", $this->datos(['rol' => 'cobrador']))->assertSessionHasErrors(['rol' => 'No puedes cambiar tu propio rol.']);
        $this->put("/usuarios/{$this->admin->id}/estado", ['activo' => false])->assertSessionHasErrors('activo');
        $this->put("/usuarios/{$this->admin->id}", $this->datos(['rol' => 'admin', 'password' => '']))->assertSessionHasNoErrors();

        $this->assertTrue($this->admin->refresh()->activo);
        $this->assertTrue($this->admin->esAdmin());
    }

    public function test_al_desactivarlo_sale_y_no_vuelve_a_entrar(): void
    {
        $otro = User::factory()->cobrador()->create();
        $this->actingAs($this->admin)->put("/usuarios/{$otro->id}/estado", ['activo' => false])->assertRedirect('/usuarios');

        $this->actingAs($otro->refresh())->get('/cartera')->assertRedirect('/ingreso');
        $this->assertGuest();
        $this->post('/ingreso', ['email' => $otro->email, 'password' => 'secreta'])->assertSessionHasErrors('email');
        config(['app.demo' => true]);
        $this->post('/ingreso/demo', ['rol' => 'cobrador'])->assertNotFound();
        $this->assertGuest();
    }

    public function test_cambiar_la_contrasena_cierra_las_sesiones_abiertas(): void
    {
        $otro = User::factory()->cobrador()->create();
        $this->actingAs($otro)->get('/cartera')->assertOk();
        $otro->update(['password' => 'otra-clave-larga']);

        $this->get('/cartera')->assertRedirect('/ingreso');
    }
}
