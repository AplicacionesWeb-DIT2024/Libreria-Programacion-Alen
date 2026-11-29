<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Validation\Rule;

class EditarClienteRequest extends RegistroClienteRequest
{
    public function rules(): array
    {
        $id = $this->user()->id;
        $fechaMaxima = now()->subYears(18)->toDateString();

        return [
            'nombre'   => ['sometimes', 'required', 'string', 'max:255', 'regex:' . self::REGEX_NOMBRE],
            'apellido' => ['sometimes', 'required', 'string', 'max:255', 'regex:' . self::REGEX_NOMBRE],
            'username' => [
                'sometimes', 'required', 'string', 'min:4', 'max:50',
                'regex:/^[A-Za-z0-9._-]+$/',
                function ($attribute, $value, $fail) use ($id) {
                    $existe = User::whereRaw('LOWER(username) = ?', [mb_strtolower(trim($value))])
                        ->where('id', '!=', $id)   
                        ->exists();
                    if ($existe) {
                        $fail('Ya existe un usuario con ese nombre de usuario.');
                    }
                },
            ],
            'email' => [
                'sometimes', 'required', 'email:rfc', 'max:255', 'regex:/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/',
                function ($attribute, $value, $fail) use ($id) {
                    $existe = User::whereRaw('LOWER(email) = ?', [mb_strtolower(trim($value))])
                        ->where('id', '!=', $id)
                        ->exists();
                    if ($existe) {
                        $fail('Ya existe un usuario con ese email.');
                    }
                },
            ],
            'fecha_nacimiento' => [
                'sometimes', 'required', 'date_format:Y-m-d',
                'after_or_equal:1900-01-01',
                'before_or_equal:' . $fechaMaxima,
            ],
            'pais_telefono' => [
                'nullable', 'required_with:telefono',
                Rule::in(array_keys(config('paises_telefono'))),
            ],
            'telefono' => ['sometimes', 'nullable', 'regex:/^\d{6,14}$/'],

            'domicilio_calle'         => ['sometimes', 'required', 'string', 'max:255'],
            'domicilio_numero'        => ['sometimes', 'required', 'string', 'max:20', 'regex:/^([0-9]+[A-Za-z]?|[Ss]\/[Nn])$/'],
            'domicilio_localidad'     => ['sometimes', 'required', 'string', 'max:255'],
            'domicilio_provincia'     => ['sometimes', 'required', 'string', Rule::in(self::PROVINCIAS)],
            'domicilio_codigo_postal' => ['sometimes', 'required', 'regex:/^\d{4}$/'],

            'foto_perfil' => [
                'nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp',
                'mimetypes:image/jpeg,image/png,image/webp', 'max:2048',
            ],
            'eliminar_foto' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return array_merge(parent::messages(), [
            'eliminar_foto.boolean' => 'El valor para eliminar la foto no es válido.',
        ]);
    }
}