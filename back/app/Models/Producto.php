<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Producto extends Model
{

    use HasFactory, SoftDeletes;

    protected $fillable = [
        'nombre',
        'categoria',
        'precio_compra',
        'precio_venta',
        'stock_unidades',
        'unidades_por_caja',
    ];

    protected function casts(): array
    {
        return [
            'precio_compra' => 'decimal:2',
            'precio_venta' => 'decimal:2',
            'stock_unidades' => 'integer',
            'unidades_por_caja' => 'integer',
        ];
    }

    public function ventas()
    {
        return $this->hasMany(Venta::class);
    }
}
