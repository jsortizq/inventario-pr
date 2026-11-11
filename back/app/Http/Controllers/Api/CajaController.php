<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Gasto;
use App\Models\Venta;
use App\Models\Caja;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CajaController extends Controller
{
    public function resumen(Request $request): JsonResponse
    {
        $fecha = $request->query('fecha') ? Carbon::parse($request->query('fecha')) : Carbon::today();

        $ventasHoy = Venta::whereDate('fecha', $fecha)->get();
        $totalVentas = $ventasHoy->sum('total');
        $costoVentas = $ventasHoy->sum(function ($v) {
            if (!$v->producto) return 0;
            $unidades = $v->tipo === 'caja'
                ? $v->cantidad * $v->producto->unidades_por_caja
                : $v->cantidad;
            return $v->producto->precio_compra * $unidades;
        });

        $gastosHoy = Gasto::whereDate('fecha', $fecha)->get();
        $totalGastos = $gastosHoy->sum('monto');

        $cajaBase = Caja::firstWhere('fecha_apertura', $fecha)->base ?? 0;
        $cajaActual = $cajaBase + $totalVentas - $totalGastos;
        $gananciaNeta = $totalVentas - $costoVentas - $totalGastos;

        return response()->json([
            'ventas' => $ventasHoy,
            'gastos' => $gastosHoy,
            'total_ventas' => $totalVentas,
            'total_gastos' => $totalGastos,
            'caja_actual' => $cajaActual,
            'ganancia_neta' => $gananciaNeta,
            'caja_base' => $cajaBase
        ]);
    }


    // public function abrirCaja(): JsonResponse
    // {
    //     $fechaActual = Carbon::today();

    //     $consultarCajaAbierta = Caja::whereDate('fecha_apertura', $fechaActual)->first();

    //     if ($consultarCajaAbierta) {
    //         return response()->json(['message' => 'Ya hay una caja abierta para hoy.'], 400);
    //     }

    //     $montoAnterior = Caja::whereDate('fecha_apertura', '<', $fechaActual)
    //         ->orderBy('fecha_apertura', 'desc')
    //         ->value('monto_caja_final');


    //     $idPersonaResponsableCaja = auth()->user()->id;

    //     if (!$montoAnterior || $montoAnterior === null) {

    //         $caja = Caja::create([
    //             'user_id' => $idPersonaResponsableCaja,
    //             'fecha_apertura' => $fechaActual,
    //         ]);

    //     } else {
    //         $caja = Caja::create([
    //             'user_id' => $idPersonaResponsableCaja,
    //             'base' => $montoAnterior,
    //             'fecha_apertura' => $fechaActual,
    //         ]);
    //     }

    //     return response()->json([
    //         'message' => 'Caja abierta exitosamente.',
    //         'caja' => $caja,
    //     ], 201);

    // }

    // public function cerrarCaja(Request $request): JsonResponse
    // {
    //     $cajaActual = Caja::whereDate('fecha_apertura', Carbon::today())->first();

    //     if (!$cajaActual) {
    //         return response()->json(['message' => 'No hay caja abierta para cerrar.'], 404);
    //     }

    //     $totalVentas = Venta::whereDate('fecha', Carbon::today())->sum('total');

    //     $cajaActual->update([
    //         'fecha_cierre' => Carbon::now(),
    //     ]);

    //     $montoRetirado = $request->input('monto_retirado', 0);
    //     $cajaActual->update([
    //         'monto_caja_final' => $cajaActual->base + $totalVentas - $montoRetirado,
    //         'monto_retirado' => $montoRetirado,
    //         'estado' => false,
    //     ]);

    //     return response()->json([
    //         'message' => 'Caja cerrada exitosamente.',
    //         'caja' => $cajaActual,
    //     ]);
    // }

    public function editarBaseCaja(Request $request): JsonResponse
    {
        $request->validate([
            'base' => 'required|numeric|min:0',
        ]);

        $caja = Caja::firstOrCreate(
            ['fecha_apertura' => Carbon::today(), 'user_id' => auth()->user()->id],
            ['base' => $request->input('base')]
        );

        if ($caja->wasRecentlyCreated === false) {
            $caja->update(['base' => $request->input('base')]);
        }

        return response()->json([
            'message' => 'Base de caja editada exitosamente.',
            'caja' => $caja,
        ], 201);
    }
}
