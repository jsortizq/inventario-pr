<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Caja;
use App\Models\Gasto;
use App\Models\Producto;
use App\Models\Venta;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function resumen(): JsonResponse
    {
        $hoy = Carbon::today();

        $ventasHoy = Venta::whereDate('fecha', $hoy)->get();
        $totalVentasHoy = $ventasHoy->sum('total');

        $totalGastosHoy = Gasto::whereDate('fecha', $hoy)->sum('monto');

        $todasLasVentas = Venta::all();
        $totalVentas = $todasLasVentas->sum('total');
        $costoVentas = $todasLasVentas->sum(function ($v) {
            if (!$v->producto) return 0;
            $unidades = $v->tipo === 'caja'
                ? $v->cantidad * $v->producto->unidades_por_caja
                : $v->cantidad;
            return $v->producto->precio_compra * $unidades;
        });

        $totalGastos = Gasto::sum('monto');

        $ultimaCaja = Caja::orderBy('fecha_apertura', 'desc')->first();
        $cajaBase = $ultimaCaja->base ?? 0;
        $cajaActual = $cajaBase + $totalVentas - $totalGastos;
        $gananciaNeta = $totalVentas - $costoVentas - $totalGastos;

        $criticos = Producto::where('stock_unidades', '<=', 5)->get();

        return response()->json([
            'ventas_hoy' => $totalVentasHoy,
            'gastos_hoy' => $totalGastosHoy,
            'caja_actual' => $cajaActual,
            'ganancia_neta' => $gananciaNeta,
            'productos_criticos' => $criticos,
        ]);
    }
}
