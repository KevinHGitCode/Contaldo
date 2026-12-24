<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('facturas', fn (Blueprint $table) => $table->json('receptor')->nullable()->after('emisor'));
        Schema::table('factura_lineas', function (Blueprint $table) {
            $table->string('codigo', 20)->nullable()->after('producto_id');
            $table->string('unidad', 30)->nullable()->after('descripcion');
        });

        // Las facturas que ya existen toman los datos de hoy: los del día en que se emitieron no quedaron guardados.
        DB::statement("UPDATE facturas f JOIN clientes c ON c.id = f.cliente_id
            SET f.receptor = JSON_OBJECT('nombre', c.nombre, 'documento', c.documento, 'telefono', c.telefono, 'ciudad', c.ciudad)");
        DB::statement('UPDATE factura_lineas l JOIN productos p ON p.id = l.producto_id SET l.codigo = p.codigo, l.unidad = p.unidad');

        Schema::table('facturas', fn (Blueprint $table) => $table->json('receptor')->nullable(false)->change());
        Schema::table('factura_lineas', function (Blueprint $table) {
            $table->string('codigo', 20)->nullable(false)->change();
            $table->string('unidad', 30)->nullable(false)->change();
        });
    }

    public function down(): void
    {
        Schema::table('factura_lineas', fn (Blueprint $table) => $table->dropColumn(['codigo', 'unidad']));
        Schema::table('facturas', fn (Blueprint $table) => $table->dropColumn('receptor'));
    }
};
