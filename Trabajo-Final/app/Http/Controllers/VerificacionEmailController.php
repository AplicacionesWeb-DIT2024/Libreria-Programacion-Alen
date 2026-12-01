<?php

namespace App\Http\Controllers;

use App\Models\VerificacionEmail;
use App\Services\CodigoVerificacionEmail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class VerificacionEmailController extends Controller
{
    public function enviar(Request $request)
    {
        $user = $request->user();

        if ($user->email_verified_at) {
            return response()->json(['message' => 'Su email ya está verificado.'], 409);
        }

        $espera = CodigoVerificacionEmail::segundosParaReenviar($user);
        if ($espera > 0) {
            return response()->json([
                'message'  => "Espere {$espera} segundos para pedir otro código.",
                'espera'   => $espera,
            ], 429);
        }

        try {
            CodigoVerificacionEmail::enviar($user);
        } catch (\Throwable $error) {
            report($error);
            return response()->json(['message' => 'No se pudo enviar el código. Intente de nuevo en unos minutos.'], 502);
        }

        return response()->json([
            'message' => 'Le enviamos un código nuevo a ' . $user->email . '.',
            'espera'  => CodigoVerificacionEmail::SEGUNDOS_ESPERA,
        ]);
    }

    public function verificar(Request $request)
    {
        $request->validate(
            ['codigo' => ['required', 'regex:/^\d{6}$/']],
            ['codigo.required' => 'Ingrese el código.', 
            'codigo.regex' => 'El código debe tener 6 números.'],
        );

        $user = $request->user();

        if ($user->email_verified_at) {
            return response()->json(['user' => $user->load('cliente')]);
        }

        $verificacion = VerificacionEmail::where('user_id', $user->id)->first();

        if (!$verificacion) {
            return $this->error('No tiene un código vigente. Toque "Reenviar código" para recibir uno.');
        }

        if ($verificacion->expira_en->isPast()) {
            return $this->error('El código ha vencido. Pida uno nuevo.');
        }

        if ($verificacion->intentos >= CodigoVerificacionEmail::MAX_INTENTOS) {
            return $this->error('Hizo demasiados intentos. Pida un código nuevo.');
        }

        if (!Hash::check($request->codigo, $verificacion->codigo)) {
            $verificacion->increment('intentos');
            $quedan = CodigoVerificacionEmail::MAX_INTENTOS - $verificacion->intentos;

            return $this->error($quedan > 0
                ? "El código no es correcto. Le quedan {$quedan} " . ($quedan === 1 ? 'intento.' : 'intentos.')
                : 'El código no es correcto. Pida uno nuevo.');
        }

        $user->forceFill(['email_verified_at' => now()])->save();
        $verificacion->delete();

        return response()->json([
            'message' => 'Su email ha sido verificado.',
            'user'    => $user->load('cliente'),
        ]);
    }

    private function error(string $mensaje)
    {
        return response()->json(['message' => $mensaje, 'errors' => ['codigo' => [$mensaje]]], 422);
    }
}