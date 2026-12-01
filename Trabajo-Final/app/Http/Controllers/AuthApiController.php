<?php

namespace App\Http\Controllers;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Cliente;
use App\Enums\Role;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\Http\Requests\RegistroClienteRequest;
use App\Http\Requests\EditarClienteRequest;
use App\Http\Requests\CambiarPasswordRequest;
use \App\Services\CodigoVerificacionEmail;


class AuthApiController extends Controller
{

    public function registrarApi(RegistroClienteRequest $request)
    {
        $datos = $request->validated();
        $foto = null;
        if ($request->hasFile('foto_perfil')) {
            try {
                $foto = $request->file('foto_perfil')->storeOnCloudinary('clientes');
            } catch (\Throwable $error) {
                report($error);
                $mensaje = 'No se pudo subir la foto de perfil. Intente de nuevo o regístrese sin foto.';
                return response()->json([
                    'message' => $mensaje,
                    'errors'  => ['foto_perfil' => [$mensaje]],
                ], 502);
            }
        }
        try {
            [$user, $token] = DB::transaction(function () use ($datos, $foto) {
                $user = new User();
                $user->name = $datos['nombre'];
                $user->apellido = $datos['apellido'];
                $user->username = $datos['username'];
                $user->email = $datos['email'];
                $user->password = Hash::make($datos['password']);
                $user->role = Role::Cliente;
                $user->activo = true;
                $user->save();

                $user->usuario_creacion = $user->id;
                $user->usuario_modificacion = $user->id;
                $user->save();

                $cliente = new Cliente();
                $cliente->user_id = $user->id;
                $cliente->fecha_nacimiento = $datos['fecha_nacimiento'];
                if (!empty($datos['telefono'])) {
                    $prefijo = config("paises_telefono.{$datos['pais_telefono']}.prefijo");
                    $cliente->pais_telefono = $datos['pais_telefono'];
                    $cliente->telefono = $prefijo . $datos['telefono'];
                } else {
                    $cliente->pais_telefono = null;
                    $cliente->telefono = null;
                }
                $cliente->domicilio_calle = $datos['domicilio_calle'];
                $cliente->domicilio_numero = $datos['domicilio_numero'];
                $cliente->domicilio_localidad = $datos['domicilio_localidad'];
                $cliente->domicilio_provincia = $datos['domicilio_provincia'];
                $cliente->domicilio_codigo_postal = $datos['domicilio_codigo_postal'];

                if ($foto) {
                    $cliente->foto_perfil = $foto->getSecurePath();
                    $cliente->foto_perfil_public_id = $foto->getPublicId();
                }
                $cliente->save();


                try {
                    CodigoVerificacionEmail::enviar($user);
                } catch (\Throwable $error) {
                    report($error);
                }
                $token = $user->createToken('react')->plainTextToken;

                return [$user, $token];
            });
        } catch (\Throwable $error) {
            report($error);
            if ($foto) {
                try {
                    Cloudinary::destroy($foto->getPublicId());
                } catch (\Throwable $errorBorrado) {
                    report($errorBorrado);
                }
            }
            return response()->json([
                'message' => 'No se pudo crear el usuario. Intente de nuevo más tarde.',
            ], 500);
        }

        return response()->json([
            'token' => $token,
            'user' => $user->load('cliente'),
        ], 201);
    }

    public function perfilApi(Request $request){
        return response()->json($request->user()->load('cliente'));
    }



    public function editarApi(EditarClienteRequest $request){
        $user = $request->user();
        $cliente = $user->cliente;

        if (!$cliente) {
            return response()->json(['message' => 'Solo los clientes pueden editar su perfil.'], 403);
        }

        $datos = $request->validated();
        $eliminarFoto = $request->boolean('eliminar_foto');

        $foto = null;
        if ($request->hasFile('foto_perfil')) {
            try {
                $foto = $request->file('foto_perfil')->storeOnCloudinary('clientes');
            } catch (\Throwable $error) {
                report($error);
                $mensaje = 'No se pudo subir la foto de perfil. Intente de nuevo más tarde.';
                return response()->json([
                    'message' => $mensaje,
                    'errors'  => ['foto_perfil' => [$mensaje]],
                ], 502);
            }
        }
        $publicIdViejo = $cliente->foto_perfil_public_id;
        $cambiaFoto = $foto || $eliminarFoto;
        $cambiaEmail = array_key_exists('email', $datos) && mb_strtolower($datos['email']) !== mb_strtolower($user->email);

        try {
            DB::transaction(function () use ($user, $cliente, $datos, $foto, $eliminarFoto, $cambiaEmail) {
                $camposUser = [
                    'nombre'   => 'name',
                    'apellido' => 'apellido',
                    'username' => 'username',
                    'email'    => 'email',
                ];
                foreach ($camposUser as $campo => $columna) {
                    if (array_key_exists($campo, $datos)) {
                        $user->{$columna} = $datos[$campo];
                    }
                }
                if ($cambiaEmail) {
                    $user->email_verified_at = null;
                }
                $user->usuario_modificacion = $user->id;
                $user->save();

                $camposCliente = ['fecha_nacimiento', 'domicilio_calle', 'domicilio_numero',
                    'domicilio_localidad', 'domicilio_provincia', 'domicilio_codigo_postal',
                ];
                foreach ($camposCliente as $campo) {
                    if (array_key_exists($campo, $datos)) {
                        $cliente->{$campo} = $datos[$campo];
                    }
                }

                if (array_key_exists('telefono', $datos)) {
                    if (!empty($datos['telefono'])) {
                        $prefijo = config("paises_telefono.{$datos['pais_telefono']}.prefijo");
                        $cliente->pais_telefono = $datos['pais_telefono'];
                        $cliente->telefono = $prefijo . $datos['telefono'];
                    } else {
                        $cliente->pais_telefono = null;
                        $cliente->telefono = null;
                    }
                }

                if ($foto) {
                    $cliente->foto_perfil = $foto->getSecurePath();
                    $cliente->foto_perfil_public_id = $foto->getPublicId();
                } elseif ($eliminarFoto) {
                    $cliente->foto_perfil = null;
                    $cliente->foto_perfil_public_id = null;
                }

                $cliente->save();
            });
        } catch (\Throwable $error) {
            report($error);
            if ($foto) {
                try {
                    Cloudinary::destroy($foto->getPublicId());
                } catch (\Throwable $errorBorrado) {
                    report($errorBorrado);
                }
            }
            return response()->json([
                'message' => 'No se pudieron guardar los cambios. Intente de nuevo más tarde.',
            ], 500);
        }

        if ($cambiaFoto && $publicIdViejo) {
            try {
                Cloudinary::destroy($publicIdViejo);
            } catch (\Throwable $error) {
                report($error); 
            }
        }

        if ($cambiaEmail) {
            try {
                CodigoVerificacionEmail::enviar($user);
            } catch (\Throwable $error) {
                report($error);
            }
        }

        return response()->json([
            'message' => $cambiaEmail ? 'Perfil actualizado. Le enviamos un código a su email nuevo para verificarlo.' : 'Perfil actualizado.',
            'user' => $user->fresh('cliente'),
            'verificar_email' => $cambiaEmail,
        ]);
    }


    public function cambiarPasswordApi(CambiarPasswordRequest $request){
        $user = $request->user();

        try {
            DB::transaction(function () use ($user, $request) {
                $user->password = Hash::make($request->validated('password'));
                $user->usuario_modificacion = $user->id;
                $user->save();

                $tokenActual = $user->currentAccessToken();
                $user->tokens()
                    ->when($tokenActual?->id, fn ($consulta, $id) => $consulta->where('id', '!=', $id))
                    ->delete();
            });
        } catch (\Throwable $error) {
            report($error);
            return response()->json([
                'message' => 'No se pudo cambiar la contraseña. Intente de nuevo más tarde.',
            ], 500);
        }

        return response()->json([
            'message' => 'Contraseña actualizada. Se cerró la sesión en los demás dispositivos.',
        ]);
    }


    public function loguearApi(Request $request)
    {
        $credentials = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ], [
            'username.required' => 'Ingrese su nombre de usuario.',
            'password.required' => 'Ingrese su contraseña.',
        ]);

        $user = User::whereRaw('LOWER(username) = ?', [mb_strtolower(trim($credentials['username']))])
            ->where('activo', true)
            ->where('role', Role::Cliente)
            ->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            return response()->json(['error' => 'Usuario o contraseña incorrectos'], 401);
        }

        $token = $user->createToken('react')->plainTextToken;
        return response()->json([
            'token' => $token,
            'user' => $user->load('cliente'),
        ], 200);
    }


    public function desloguearApi(Request $request) {
       $request->user()->currentAccessToken()->delete();

       return response()->json(['message' => 'Sesión cerrada'], 200);
    }
}
