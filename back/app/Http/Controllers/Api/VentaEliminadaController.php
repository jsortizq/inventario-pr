<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Producto;
use App\Models\Venta;
use App\Models\VentaEliminada;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class VentaEliminadaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = VentaEliminada::with('eliminadoPor');

        if ($request->filled('fecha')) {
            $query->whereDate('created_at', $request->fecha);
        }

        return response()->json($query->orderBy('created_at', 'desc')->get());
    }

    public function store(Request $request, Venta $venta): JsonResponse
    {
        $validated = $request->validate([
            'motivo' => 'required|string|min:1',
        ]);

        $producto = Producto::findOrFail($venta->producto_id);

        $unidadesDevueltas = $venta->tipo === 'caja'
            ? $venta->cantidad * $producto->unidades_por_caja
            : $venta->cantidad;

        DB::beginTransaction();

        try {
            VentaEliminada::create([
                'venta_original_id' => $venta->id,
                'producto_id' => $venta->producto_id,
                'producto_nombre' => $venta->producto_nombre,
                'tipo' => $venta->tipo,
                'cantidad' => $venta->cantidad,
                'total' => $venta->total,
                'fecha_venta_original' => $venta->fecha,
                'unidades_devueltas' => $unidadesDevueltas,
                'eliminado_por' => $request->user()->id,
                'motivo' => $validated['motivo'],
            ]);

            $producto->increment('stock_unidades', $unidadesDevueltas);

            $venta->delete();

            DB::commit();

            return response()->json([
                'message' => 'Venta eliminada correctamente',
                'unidades_devueltas' => $unidadesDevueltas,
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Error al eliminar la venta',
            ], 500);
        }
    }
}
