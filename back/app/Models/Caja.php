<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Caja extends Model
{
    protected $table = 'caja';

    protected $fillable = [
        'user_id',
        'base',
        'monto_caja_final',
        'monto_retirado',
        'fecha_apertura',
        'fecha_cierre',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
