<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Producto;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductoController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Producto::query();

        if ($request->filled('busqueda')) {
            $query->where('nombre', 'like', '%' . $request->busqueda . '%');
        }

        if ($request->filled('categoria')) {
            $query->where('categoria', $request->categoria);
        }

        return response()->json($query->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'categoria' => 'required|string|max:255',
            'precio_compra' => 'required|numeric|min:0',
            'precio_venta' => 'required|numeric|min:0',
            'stock_unidades' => 'required|integer|min:0',
            'unidades_por_caja' => 'required|integer|min:1',
        ]);

        $producto = Producto::create($validated);

        return response()->json($producto, 201);
    }

    public function show(Producto $producto): JsonResponse
    {
        return response()->json($producto);
    }

    public function update(Request $request, Producto $producto): JsonResponse
    {
        $validated = $request->validate([
            'nombre' => 'sometimes|string|max:255',
            'categoria' => 'sometimes|string|max:255',
            'precio_compra' => 'sometimes|numeric|min:0',
            'precio_venta' => 'sometimes|numeric|min:0',
            'stock_unidades' => 'sometimes|integer|min:0',
            'unidades_por_caja' => 'sometimes|integer|min:1',
        ]);

        $producto->update($validated);

        return response()->json($producto);
    }

    public function destroy(Producto $producto): JsonResponse
    {
        $producto->delete();

        return response()->json(null, 204);
    }

    public function criticos(): JsonResponse
    {
        return response()->json(Producto::where('stock_unidades', '<=', 5)->get());
    }

    public function disponibles(): JsonResponse
    {
        return response()->json(Producto::where('stock_unidades', '>', 0)->get());
    }

    public function contadores(): JsonResponse
    {
        $productos = Producto::all();
        $total = $productos->count();
        $categorias = $productos->pluck('categoria')->unique()->count();
        $criticos = $productos->where('stock_unidades', '<=', 5)->count();
        $valorTotal = $productos->sum(fn($p) => $p->precio_compra * $p->stock_unidades);

        return response()->json([
            'total_productos' => $total,
            'total_categorias' => $categorias,
            'stock_bajo' => $criticos,
            'valor_total_inventario' => $valorTotal,
        ]);
    }
}
