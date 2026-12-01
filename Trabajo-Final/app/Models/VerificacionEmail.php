<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VerificacionEmail extends Model
{
    protected $table = 'verificaciones_email';

    protected $fillable = ['user_id', 'codigo', 'expira_en', 'intentos', 'enviado_en'];

    protected $hidden = ['codigo'];

    protected $casts = [
        'expira_en'  => 'datetime',
        'enviado_en' => 'datetime',
    ];
}
