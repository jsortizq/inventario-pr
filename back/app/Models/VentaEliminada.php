<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class VentaEliminada extends Model
{
    protected $table = 'ventas_eliminadas';

    protected $fillable = [
        'venta_original_id',
        'producto_id',
        'producto_nombre',
        'tipo',
        'cantidad',
        'total',
        'fecha_venta_original',
        'unidades_devueltas',
        'eliminado_por',
        'motivo',
    ];

    protected function casts(): array
    {
        return [
            'cantidad' => 'integer',
            'total' => 'decimal:2',
            'unidades_devueltas' => 'integer',
            'fecha_venta_original' => 'date',
        ];
    }

    public function producto()
    {
        return $this->belongsTo(Producto::class);
    }

    public function eliminadoPor()
    {
        return $this->belongsTo(User::class, 'eliminado_por');
    }
}
