<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Localidad;

class Cliente extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'fecha_nacimiento',
        'telefono',
        'domicilio_calle',
        'domicilio_numero',
        'localidad_id',
        'domicilio_codigo_postal',
    ];

    protected $hidden = [
        'foto_perfil_public_id',
    ];

    protected $casts = [
        'fecha_nacimiento' => 'date:Y-m-d',
    ];

    protected $with = ['localidad.provincia'];

    protected $appends = ['domicilio_localidad', 'domicilio_provincia', 'provincia_id'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function localidad(): BelongsTo
    {
        return $this->belongsTo(Localidad::class);
    }

    protected function domicilioLocalidad(): Attribute
    {
        return Attribute::get(fn () => $this->localidad?->nombre);
    }

    protected function domicilioProvincia(): Attribute
    {
        return Attribute::get(fn () => $this->localidad?->provincia?->nombre);
    }

    protected function provinciaId(): Attribute
    {
        return Attribute::get(fn () => $this->localidad?->provincia_id);
    }

    public function getDomicilioCompletoAttribute(): string
    {
        return "{$this->domicilio_calle} {$this->domicilio_numero}, {$this->domicilio_localidad}, {$this->domicilio_provincia} - ({$this->domicilio_codigo_postal})";
    }
}