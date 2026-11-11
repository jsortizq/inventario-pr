<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ventas_eliminadas', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('venta_original_id')->nullable();
            $table->unsignedBigInteger('producto_id');
            $table->string('producto_nombre');
            $table->enum('tipo', ['unidad', 'caja']);
            $table->integer('cantidad');
            $table->decimal('total', 10, 2);
            $table->date('fecha_venta_original');
            $table->integer('unidades_devueltas');
            $table->unsignedBigInteger('eliminado_por');
            $table->string('motivo');
            $table->timestamps();

            $table->foreign('producto_id')->references('id')->on('productos');
            $table->foreign('eliminado_por')->references('id')->on('users');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ventas_eliminadas');
    }
};
