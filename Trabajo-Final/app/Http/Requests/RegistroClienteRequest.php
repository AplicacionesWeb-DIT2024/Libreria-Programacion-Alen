<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class RegistroClienteRequest extends FormRequest
{
    protected const REGEX_NOMBRE = "/^\p{L}[\p{L}\s'’-]*$/u";

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $limpiar = fn ($valor) => is_string($valor) ? preg_replace('/\s+/u', ' ', trim($valor)) : $valor;

        $campos = [
            'nombre', 'apellido', 'username', 'telefono',
            'domicilio_calle', 'domicilio_numero', 'domicilio_codigo_postal',
        ];

        $datos = [];
        foreach ($campos as $campo) {
            if ($this->has($campo)) {
                $datos[$campo] = $limpiar($this->input($campo));
            }
        }

        if ($this->has('email')) {
            $datos['email'] = mb_strtolower(trim((string) $this->input('email')));
        }

        $pais = $this->filled('pais_telefono') ? mb_strtoupper(trim((string) $this->input('pais_telefono'))) : null;

        if ($this->has('telefono')) {
            $crudo = trim((string) $this->input('telefono'));
            $telefono = preg_replace('/\D+/', '', $crudo);

            $prefijo = $pais ? ltrim((string) config("paises_telefono.{$pais}.prefijo"), '+') : '';
            if (str_starts_with($crudo, '+') && $prefijo !== '' && str_starts_with($telefono, $prefijo)) {
                $telefono = substr($telefono, strlen($prefijo));
            }

            $telefono = ltrim($telefono, '0');

            $datos['telefono'] = $telefono !== '' ? $telefono : null;
        }
        $datos['pais_telefono'] = ($datos['telefono'] ?? null) ? $pais : null;

        $this->merge($datos);
    }

    public function rules(): array
    {
        $fechaMaxima = now()->subYears(18)->toDateString();

        return [
            'nombre' => ['required', 'string', 'max:255', 'regex:' . self::REGEX_NOMBRE],
            'apellido' => ['required', 'string', 'max:255', 'regex:' . self::REGEX_NOMBRE],
            'username' => [
                'required', 'string', 'min:4', 'max:50',
                'regex:/^[A-Za-z0-9._-]+$/',
                function ($attribute, $value, $fail) {
                    if (User::whereRaw('LOWER(username) = ?', [mb_strtolower(trim($value))])->exists()) {
                        $fail('Ya existe un usuario con ese nombre de usuario.');
                    }
                },
            ],
            'email' => [
                'required', 'email:rfc', 'max:255', 'regex:/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/',
                function ($attribute, $value, $fail) {
                    if (User::whereRaw('LOWER(email) = ?', [mb_strtolower(trim($value))])->exists()) {
                        $fail('Ya existe un usuario con ese email.');
                    }
                },
            ],
            'password' => [
                'required', 'string', 'max:72', 'confirmed',
                Password::min(8)->letters()->mixedCase()->numbers(),
            ],
            'fecha_nacimiento' => [
                'required', 'date_format:Y-m-d',
                'after_or_equal:1900-01-01',
                'before_or_equal:' . $fechaMaxima,
            ],
            'pais_telefono' => [
                'nullable', 'required_with:telefono',
                Rule::in(array_keys(config('paises_telefono'))),
            ],
            'telefono' => ['nullable', 'regex:/^\d{6,14}$/'],
            'domicilio_calle' => ['required', 'string', 'max:255', 'regex:/^[\p{L}\d][\p{L}\d\s.\'’-]*$/u'],
            'domicilio_numero' => ['required', 'string', 'max:6', 'regex:/^(\d{1,6}|S\/N)$/'],
            'localidad_id' => ['required', 'integer', Rule::exists('localidades', 'id')],
            'domicilio_codigo_postal' => ['required', 'regex:/^\d{4}$/'],
            'foto_perfil' => [
                'nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp',
                'mimetypes:image/jpeg,image/png,image/webp',
                'max:2048',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'required' => 'El campo :attribute es obligatorio.',
            'max' => 'El campo :attribute no puede superar los :max caracteres.',

            'nombre.regex' => 'El nombre solo puede tener letras, espacios, apóstrofes y guiones, y debe empezar con una letra.',
            'apellido.regex' => 'El apellido solo puede tener letras, espacios, apóstrofes y guiones, y debe empezar con una letra.',

            'username.min' => 'El nombre de usuario debe tener al menos 4 caracteres.',
            'username.max' => 'El nombre de usuario no puede superar los 50 caracteres.',
            'username.regex' => 'El nombre de usuario solo puede tener letras, números, puntos, guiones y guiones bajos (sin espacios).',

            'email.email' => 'Ingrese un email válido.',
            'email.regex' => 'Ingrese un email válido.',

            'password.confirmed' => 'Las contraseñas no coinciden.',
            'password.max' => 'La contraseña no puede superar los 72 caracteres.',
            'password.min' => 'La contraseña debe tener al menos 8 caracteres.',
            'password.letters' => 'La contraseña debe incluir al menos una letra.',
            'password.mixed' => 'La contraseña debe incluir mayúsculas y minúsculas.',
            'password.numbers' => 'La contraseña debe incluir al menos un número.',

            'fecha_nacimiento.date_format' => 'Ingrese una fecha de nacimiento válida.',
            'fecha_nacimiento.before_or_equal' => 'Debe ser mayor de 18 años para registrarse.',
            'fecha_nacimiento.after_or_equal' => 'Ingrese una fecha de nacimiento válida.',

            'pais_telefono.required_with' => 'Elija el país del teléfono.',
            'pais_telefono.in' => 'Elija un país de la lista.',
            'telefono.regex' => 'Ingrese el teléfono sin el código de país: entre 6 y 14 números (ej: 2804252123).',
            'domicilio_calle.regex' => 'La calle solo puede tener letras, números, espacios, puntos, guiones y apóstrofes.',
            'domicilio_numero.regex' => 'Use solo números (hasta 6), o S/N si no tiene número.',
            'localidad_id.required' => 'Elija su localidad.',
            'localidad_id.integer' => 'Elija una localidad de la lista.',
            'localidad_id.exists' => 'Elija una localidad de la lista.',
            'domicilio_codigo_postal.regex' => 'El código postal debe tener 4 números.',
            'foto_perfil.image' => 'El archivo debe ser una imagen.',
            'foto_perfil.mimes' => 'La foto debe ser JPG, PNG o WEBP.',
            'foto_perfil.mimetypes' => 'La foto debe ser JPG, PNG o WEBP.',
            'foto_perfil.max' => 'La foto no puede superar los 2 MB.',
            'foto_perfil.uploaded' => 'No se pudo subir la foto (puede ser demasiado pesada).',
        ];
    }

    public function attributes(): array
    {
        return [
            'nombre' => 'nombre',
            'apellido' => 'apellido',
            'username' => 'nombre de usuario',
            'email' => 'email',
            'password' => 'contraseña',
            'fecha_nacimiento' => 'fecha de nacimiento',
            'pais_telefono' => 'país del teléfono',
            'telefono' => 'teléfono',
            'domicilio_calle' => 'calle',
            'domicilio_numero' => 'número',
            'localidad_id' => 'localidad',
            'domicilio_codigo_postal' => 'código postal',
            'foto_perfil' => 'foto de perfil',
        ];
    }
}