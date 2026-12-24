<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Modelo descrito en docs/02-modelo-de-datos.md. El dinero va en pesos enteros. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clientes', function (Blueprint $table) {
            $table->id();
            $table->string('documento', 20)->unique();
            $table->string('nombre', 120);
            $table->string('telefono', 20)->nullable();
            $table->string('ciudad', 60)->nullable();
            $table->unsignedBigInteger('cupo');
            $table->unsignedSmallInteger('plazo_dias');
            $table->boolean('activo')->default(true);
            $table->timestamps();
        });

        Schema::create('productos', function (Blueprint $table) {
            $table->id();
            $table->string('codigo', 20)->unique();
            $table->string('nombre', 120);
            $table->string('unidad', 30);
            $table->unsignedBigInteger('precio');
            $table->boolean('activo')->default(true);
            $table->timestamps();
        });

        Schema::create('facturas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cliente_id')->constrained('clientes')->restrictOnDelete();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->date('fecha_emision');
            $table->date('fecha_vencimiento')->index();
            $table->unsignedBigInteger('total');
            $table->dateTime('anulada_en')->nullable();
            $table->foreignId('anulada_por')->nullable()->constrained('users')->restrictOnDelete();
            $table->string('motivo_anulacion')->nullable();
            $table->timestamps();
        });

        Schema::create('factura_lineas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('factura_id')->constrained('facturas')->restrictOnDelete();
            $table->foreignId('producto_id')->constrained('productos')->restrictOnDelete();
            $table->string('descripcion', 120);
            $table->unsignedBigInteger('precio_unitario');
            $table->unsignedInteger('cantidad');
            $table->timestamps();
        });

        Schema::create('abonos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('factura_id')->constrained('facturas')->restrictOnDelete();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->date('fecha')->index();
            $table->unsignedBigInteger('valor');
            $table->enum('medio', ['efectivo', 'transferencia', 'otro']);
            $table->uuid('clave')->unique();
            $table->dateTime('anulado_en')->nullable();
            $table->foreignId('anulado_por')->nullable()->constrained('users')->restrictOnDelete();
            $table->string('motivo_anulacion')->nullable();
            $table->timestamps();
        });

        foreach ([
            'productos' => ['precio_positivo' => 'precio > 0'],
            'facturas' => [
                'total_positivo' => 'total > 0',
                'vencimiento_valido' => 'fecha_vencimiento >= fecha_emision',
                'factura_anulacion_completa' => '(anulada_en IS NULL) = (anulada_por IS NULL) AND (anulada_en IS NULL) = (motivo_anulacion IS NULL)',
            ],
            'factura_lineas' => ['linea_positiva' => 'precio_unitario > 0 AND cantidad > 0'],
            'abonos' => [
                'valor_positivo' => 'valor > 0',
                'abono_anulacion_completa' => '(anulado_en IS NULL) = (anulado_por IS NULL) AND (anulado_en IS NULL) = (motivo_anulacion IS NULL)',
            ],
        ] as $tabla => $reglas) {
            foreach ($reglas as $nombre => $condicion) {
                DB::statement("ALTER TABLE {$tabla} ADD CONSTRAINT {$nombre} CHECK ({$condicion})");
            }
        }
    }

    public function down(): void
    {
        foreach (['abonos', 'factura_lineas', 'facturas', 'productos', 'clientes'] as $tabla) {
            Schema::dropIfExists($tabla);
        }
    }
};
