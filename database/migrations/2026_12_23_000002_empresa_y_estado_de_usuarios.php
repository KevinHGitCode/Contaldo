<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Una sola fila: los datos inventados de la distribuidora, que el administrador puede cambiar.
        $empresa = [
            'nombre' => 'Distribuidora El Surtidor',
            'nit' => '900555300-1',
            'direccion' => 'Calle 10 # 20-30',
            'ciudad' => 'Medellín',
            'telefono' => '604 555 0100',
        ];

        Schema::create('empresas', function (Blueprint $table) {
            $table->id();
            $table->string('nombre', 120);
            $table->string('nit', 20);
            $table->string('direccion', 120)->nullable();
            $table->string('ciudad', 60)->nullable();
            $table->string('telefono', 20)->nullable();
            $table->timestamps();
        });
        DB::table('empresas')->insert([...$empresa, 'created_at' => now(), 'updated_at' => now()]);

        Schema::table('facturas', fn (Blueprint $table) => $table->json('emisor')->nullable()->after('total'));
        DB::table('facturas')->update(['emisor' => json_encode($empresa)]);
        Schema::table('facturas', fn (Blueprint $table) => $table->json('emisor')->nullable(false)->change());

        Schema::table('users', fn (Blueprint $table) => $table->boolean('activo')->default(true)->after('rol'));
    }

    public function down(): void
    {
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn('activo'));
        Schema::table('facturas', fn (Blueprint $table) => $table->dropColumn('emisor'));
        Schema::dropIfExists('empresas');
    }
};
