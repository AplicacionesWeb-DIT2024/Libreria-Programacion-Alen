<?php

namespace App\Http\Controllers;

use App\Models\RestablecimientoPassword;
use App\Models\User;
use App\Services\CodigoRestablecerPassword;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

class PasswordOlvidadaController extends Controller
{
    private const MENSAJE_ENVIO = 'Si el email se encuentra registrado, recibirá un código de 6 números.';
    private const CODIGO_INVALIDO = 'El código no es correcto o ya se venció.';

    private function buscarCliente(string $email): ?User
    {
        return User::whereRaw('LOWER(email) = ?', [mb_strtolower(trim($email))])
            ->whereHas('cliente')
            ->first();
    }

    public function enviar(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'email' => ['required', 'email', 'max:255'],
        ], [
            'email.required' => 'Ingrese su email.',
            'email.email'    => 'Ingrese un email válido.',
        ]);

        $user = $this->buscarCliente($datos['email']);

        if ($user && CodigoRestablecerPassword::segundosParaReenviar($user) === 0) {
            try {
                CodigoRestablecerPassword::enviar($user);
            } catch (\Throwable $e) {
                report($e);
            }
        }

        return response()->json([
            'message' => self::MENSAJE_ENVIO,
            'espera'  => CodigoRestablecerPassword::SEGUNDOS_ESPERA,
        ], 200);
    }

    public function restablecer(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'email'    => ['required', 'email', 'max:255'],
            'codigo'   => ['required', 'regex:/^\d{6}$/'],
            'password' => ['required', 'confirmed', Password::min(8)->letters()->mixedCase()->numbers()],
        ], [
            'codigo.required'    => 'Ingrese el código de 6 números.',
            'codigo.regex'       => 'El código debe tener 6 números.',
            'password.required'  => 'Ingrese la contraseña nueva.',
            'password.confirmed' => 'Las contraseñas no coinciden.',
            'password.min' => 'La contraseña debe tener al menos 8 caracteres.',
            'password.letters' => 'La contraseña debe incluir al menos una letra.',
            'password.mixed' => 'La contraseña debe incluir mayúsculas y minúsculas.',
            'password.numbers' => 'La contraseña debe incluir al menos un número.',
        ]);

        $user = $this->buscarCliente($datos['email']);
        $registro = $user ? RestablecimientoPassword::where('user_id', $user->id)->first() : null;

        if (! $registro || $registro->expira_en->isPast()) {
            throw ValidationException::withMessages(['codigo' => self::CODIGO_INVALIDO]);
        }

        if ($registro->intentos >= CodigoRestablecerPassword::MAX_INTENTOS) {
            throw ValidationException::withMessages([
                'codigo' => 'Demasiados intentos. Solicite un código nuevo.',
            ]);
        }

        if (! Hash::check($datos['codigo'], $registro->codigo)) {
            $registro->increment('intentos');
            $quedan = CodigoRestablecerPassword::MAX_INTENTOS - $registro->intentos;
            throw ValidationException::withMessages([
                'codigo' => $quedan > 0
                    ? "El código no es correcto. Le quedan {$quedan} " . ($quedan === 1 ? 'intento.' : 'intentos.')
                    : 'Demasiados intentos. Solicite un código nuevo.',
            ]);
        }

        DB::transaction(function () use ($user, $registro, $datos) {
            $user->forceFill([
                'password' => Hash::make($datos['password']),
                'email_verified_at' => $user->email_verified_at ?? now(),
                'usuario_modificacion'  => $user->id,
            ])->save();

            $registro->delete();

            $user->tokens()->delete();
        });

        return response()->json([
            'message' => 'Su contraseña se ha actualizado. Ya puede iniciar sesión con la contraseña nueva.',
        ], 200);
    }
}