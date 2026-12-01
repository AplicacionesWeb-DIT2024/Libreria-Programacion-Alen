<?php

namespace App\Services;

use App\Models\User;
use App\Models\VerificacionEmail;
use App\Notifications\CodigoVerificacion;
use Illuminate\Support\Facades\Hash;

class CodigoVerificacionEmail
{
    public const MINUTOS_VALIDEZ = 15;
    public const MAX_INTENTOS    = 5;
    public const SEGUNDOS_ESPERA = 60;  

    public static function segundosParaReenviar(User $user): int
    {
        $ultima = VerificacionEmail::where('user_id', $user->id)->value('enviado_en');
        if (!$ultima) {
            return 0;
        }
        $pasaron = now()->diffInSeconds($ultima, true);
        return max(0, self::SEGUNDOS_ESPERA - (int) $pasaron);
    }

    public static function enviar(User $user): void
    {
        $codigo = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        VerificacionEmail::updateOrCreate(
            ['user_id' => $user->id],
            [
                'codigo'     => Hash::make($codigo),
                'expira_en'  => now()->addMinutes(self::MINUTOS_VALIDEZ),
                'intentos'   => 0,
                'enviado_en' => now(),
            ],
        );

        $user->notify(new CodigoVerificacion($codigo));
    }
}