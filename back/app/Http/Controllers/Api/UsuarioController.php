<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

use App\Models\User;

class UsuarioController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $usuarios = User::all();
        return response()->json($usuarios);
    }



    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'cedula' => 'required|integer|unique:users',
            'nombre' => 'required|string|max:255',
            'usuario' => 'required|string|max:255|unique:users',
            'contrasena' => 'required|string|min:8',
            'role' => 'required|string|in:admin,usuario',
        ]);

        $user = User::create([
            'cedula' => $request->cedula,
            'nombre' => $request->nombre,
            'usuario' => $request->usuario,
            'contrasena' => $request->contrasena, // 'hashed' cast on model handles bcrypt
            'role' => $request->role,
        ]);

        return response()->json(['message' => 'Usuario creado exitosamente', 'user' => $user], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $usuario = User::find($id);

        if (!$usuario) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        return response()->json($usuario);
    }

    /**
     * Show the form for editing the specified resource.
     */

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $validated = $request->validate([
            'cedula' => 'sometimes|required|integer|unique:users,cedula,' . $id,
            'nombre' => 'sometimes|required|string|max:255',
            'usuario' => 'sometimes|required|string|max:255|unique:users,usuario,' . $id,
            'contrasena' => 'sometimes|required|string|min:8',
            'role' => 'sometimes|required|string|in:admin,usuario',
        ]);

        $usuario = User::find($id);

        if (!$usuario) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        // Use only validated fields — 'hashed' cast on model handles bcrypt for contrasena
        $usuario->update($validated);

        return response()->json(['message' => 'Usuario actualizado exitosamente', 'user' => $usuario]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $usuario = User::find($id);

        if (!$usuario) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        $usuario->delete();

        return response()->json(['message' => 'Usuario eliminado exitosamente']);

    }
}
