<?php

namespace Tests\Feature;

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PortadaTest extends TestCase
{
    public function test_es_publica_y_solo_ofrece_la_demo_si_esta_encendida(): void
    {
        config(['app.demo' => true]);
        $this->get('/')->assertOk()->assertInertia(fn (Assert $p) => $p->component('Portada')->where('demo', true)->where('usuario', null));

        config(['app.demo' => false]);
        $this->get('/')->assertInertia(fn (Assert $p) => $p->where('demo', false));
    }

    public function test_quien_ya_entro_tambien_puede_verla(): void
    {
        $this->actingAs(User::factory()->create())->get('/')->assertOk()->assertInertia(fn (Assert $p) => $p->component('Portada')->has('usuario'));
    }
}
