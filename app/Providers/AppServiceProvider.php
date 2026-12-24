<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        // Falla en desarrollo si se lee un saldo sin haberlo calculado.
        Model::shouldBeStrict(! $this->app->isProduction());

        // Todo lo que el cobrador no puede hacer (docs/01-analisis.md, 1.5).
        Gate::define('administrar', fn (User $user): bool => $user->esAdmin());
    }
}
