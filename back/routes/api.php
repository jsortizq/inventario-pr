<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CajaController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\GastoController;
use App\Http\Controllers\Api\ProductoController;
use App\Http\Controllers\Api\VentaController;
use App\Http\Controllers\Api\VentaEliminadaController;
use App\Http\Controllers\Api\UsuarioController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    Route::get('/dashboard/resumen', [DashboardController::class, 'resumen']);

    Route::get('/productos', [ProductoController::class, 'index']);
    Route::get('/productos/disponibles', [ProductoController::class, 'disponibles']);

    Route::get('/ventas', [VentaController::class, 'index']);
    Route::post('/ventas', [VentaController::class, 'store']);

    Route::get('/gastos', [GastoController::class, 'index']);
    Route::post('/gastos', [GastoController::class, 'store']);
    Route::delete('/gastos/{gasto}', [GastoController::class, 'destroy']);



    /**
     * Rutas Modulo Caja
     */
    // Route::post('/caja/abrir', [CajaController::class, 'abrirCaja']);
    // Route::post('/caja/cerrar', [CajaController::class, 'cerrarCaja']);

    Route::get('/caja/resumen', [CajaController::class, 'resumen']);
    Route::post('/caja/editarBase', [CajaController::class, 'editarBaseCaja']);

    Route::middleware('role:admin')->group(function () {

        Route::get('/productos/criticos', [ProductoController::class, 'criticos']);
        Route::get('/productos/contadores', [ProductoController::class, 'contadores']);
        Route::get('/productos/{producto}', [ProductoController::class, 'show']);
        Route::post('/productos', [ProductoController::class, 'store']);
        Route::put('/productos/{producto}', [ProductoController::class, 'update']);
        Route::delete('/productos/{producto}', [ProductoController::class, 'destroy']);

        /** 
         * Rutas Modulo Gestion De Usuarios  
         */

        Route::get('/usuarios', [UsuarioController::class, 'index']);
        Route::post('/usuarios', [UsuarioController::class, 'store']);
        Route::get('/usuarios/{usuario}', [UsuarioController::class, 'show']);
        Route::put('/usuarios/{usuario}', [UsuarioController::class, 'update']);
        Route::delete('/usuarios/{usuario}', [UsuarioController::class, 'destroy']);

        /**
         * Rutas Modulo Eliminar Ventas
         */
        Route::get('/ventas-eliminadas', [VentaEliminadaController::class, 'index']);
        Route::delete('/ventas/{venta}', [VentaEliminadaController::class, 'store']);


    });
});
