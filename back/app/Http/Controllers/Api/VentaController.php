<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Producto;
use App\Models\Venta;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class VentaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Venta::query();

        if ($request->filled('fecha')) {
            $query->whereDate('fecha', $request->fecha);
        }

        return response()->json($query->orderBy('created_at', 'desc')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'ventas' => 'required|array',
            'ventas.*.producto_id' => 'required|exists:productos,id',
            'ventas.*.tipo' => 'required|in:unidad,caja',
            'ventas.*.cantidad' => 'required|integer|min:1',
        ]);

        $registradas = [];

        DB::beginTransaction();
        try {
            foreach ($validated['ventas'] as $item) {
                $producto = Producto::lockForUpdate()->findOrFail($item['producto_id']);

                $unidadesADeducir = $item['tipo'] === 'caja'
                    ? $item['cantidad'] * $producto->unidades_por_caja
                    : $item['cantidad'];

                if ($producto->stock_unidades < $unidadesADeducir) {
                    DB::rollBack();
                    return response()->json([
                        'message' => "Stock insuficiente para {$producto->nombre}",
                    ], 422);
                }

                $total = $item['tipo'] === 'caja'
                    ? $producto->precio_venta * $item['cantidad'] * $producto->unidades_por_caja
                    : $producto->precio_venta * $item['cantidad'];

                $venta = Venta::create([
                    'producto_id' => $producto->id,
                    'producto_nombre' => $producto->nombre,
                    'tipo' => $item['tipo'],
                    'cantidad' => $item['cantidad'],
                    'total' => $total,
                    'fecha' => Carbon::today(),
                ]);

                $producto->decrement('stock_unidades', $unidadesADeducir);

                $registradas[] = $venta;
            }
            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            // El detalle técnico va al log; al cliente no se le exponen datos internos.
            Log::error('Error al registrar ventas', ['exception' => $e]);
            return response()->json([
                'message' => 'Error al registrar ventas',
            ], 500);
        }

        return response()->json($registradas, 201);
    }
}
