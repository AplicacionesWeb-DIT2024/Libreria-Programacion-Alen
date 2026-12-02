<?php

namespace App\Services;

use App\Models\RestablecimientoPassword;
use App\Models\User;
use App\Notifications\CodigoRestablecerPassword as MailCodigo;
use Illuminate\Support\Facades\Hash;

class CodigoRestablecerPassword
{
    public const MINUTOS_VALIDEZ = 15;
    public const MAX_INTENTOS = 5;
    public const SEGUNDOS_ESPERA = 60;

    public static function segundosParaReenviar(User $user): int
    {
        $registro = RestablecimientoPassword::where('user_id', $user->id)->first();
        if (! $registro) {
            return 0;
        }
        return max(0, self::SEGUNDOS_ESPERA - (int) $registro->enviado_en->diffInSeconds(now()));
    }

    public static function enviar(User $user): void
    {
        $codigo = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        RestablecimientoPassword::updateOrCreate(
            ['user_id' => $user->id],
            [
                'codigo'     => Hash::make($codigo),
                'expira_en'  => now()->addMinutes(self::MINUTOS_VALIDEZ),
                'intentos'   => 0,
                'enviado_en' => now(),
            ],
        );

        $user->notify(new MailCodigo($codigo, self::MINUTOS_VALIDEZ));
    }
}