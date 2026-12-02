<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RestablecimientoPassword extends Model
{
    protected $table = 'restablecimiento_password';

    protected $fillable = ['user_id', 'codigo', 'expira_en', 'intentos', 'enviado_en'];

    protected $casts = [
        'expira_en'  => 'datetime',
        'enviado_en' => 'datetime',
    ];
}
