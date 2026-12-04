<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class ClienteSeeder extends Seeder
{
    private const CANTIDAD = 60;

    public const DOMINIO = 'example.com';

    private const PASSWORD = 'Cliente2026!';

    private const ALTAS_DESDE = '2024-11-01';

    private const NOMBRES = [
        'Sofía', 'Martina', 'Valentina', 'Camila', 'Lucía', 'Florencia', 'Agustina', 'Julieta', 'Micaela', 'Carolina',
        'Paula', 'Victoria', 'Rocío', 'Daniela', 'Natalia', 'Romina', 'Gabriela', 'Milagros', 'Abril', 'Belén',
        'Mateo', 'Santiago', 'Tomás', 'Nicolás', 'Facundo', 'Joaquín', 'Lucas', 'Matías', 'Gonzalo', 'Franco',
        'Ignacio', 'Agustín', 'Federico', 'Martín', 'Juan Pablo', 'Leandro', 'Diego', 'Sebastián', 'Emiliano', 'Bruno',
    ];

    private const APELLIDOS = [
        'González', 'Rodríguez', 'Gómez', 'Fernández', 'López', 'Díaz', 'Martínez', 'Pérez', 'Romero', 'Sosa',
        'Álvarez', 'Torres', 'Ruiz', 'Ramírez', 'Flores', 'Benítez', 'Acosta', 'Medina', 'Herrera', 'Suárez',
        'Aguirre', 'Giménez', 'Gutiérrez', 'Pereyra', 'Molina', 'Castro', 'Ortiz', 'Silva', 'Núñez', 'Luna',
        'Juárez', 'Cabrera', 'Ríos', 'Morales', 'Godoy', 'Ferreyra', 'Domínguez', 'Ledesma', 'Vega', 'Quiroga',
    ];

    private const CALLES = [
        'Av. San Martín', 'Belgrano', 'Rivadavia', 'Mitre', 'Sarmiento', '9 de Julio', '25 de Mayo', 'Moreno',
        'Av. Colón', 'Italia', 'España', 'Urquiza', 'Lavalle', 'Alvear', 'Pellegrini', 'Laprida', 'Maipú',
        'Brown', 'Güemes', 'Av. Libertador', 'Entre Ríos', 'Corrientes', 'Independencia', 'Chacabuco',
    ];

    private const CIUDADES = [
        'Córdoba', 'Rosario', 'La Plata', 'Mar del Plata', 'Mendoza', 'San Miguel de Tucumán', 'Salta', 'Santa Fe',
        'Neuquén', 'Bahía Blanca', 'Paraná', 'Posadas', 'Corrientes', 'Resistencia', 'San Juan', 'San Luis',
        'Trelew', 'Rawson', 'Puerto Madryn', 'Comodoro Rivadavia', 'Río Gallegos', 'Ushuaia', 'Santa Rosa', 'Viedma',
    ];

    public function run(): void
    {
        if (DB::table('users')->where('email', 'like', '%@' . self::DOMINIO)->exists()) {
            $this->command->warn('Los clientes de prueba ya existen; no se crean de nuevo.');
            return;
        }

        mt_srand(2026); 

        $localidades = DB::table('localidades')
            ->whereIn('nombre', self::CIUDADES)
            ->whereNotNull('codigo_postal')
            ->get(['id', 'codigo_postal']);

        if ($localidades->isEmpty()) {
            $localidades = DB::table('localidades')->whereNotNull('codigo_postal')->limit(200)->get(['id', 'codigo_postal']);
        }

        $usernames = DB::table('users')->pluck('username')->flip()->all();
        $password  = Hash::make(self::PASSWORD);
        $desde     = Carbon::parse(self::ALTAS_DESDE);
        $hasta     = now()->subDays(5);

        DB::transaction(function () use ($localidades, &$usernames, $password, $desde, $hasta) {
            for ($i = 0; $i < self::CANTIDAD; $i++) {
                $nombre   = $this->elegir(self::NOMBRES);
                $apellido = $this->elegir(self::APELLIDOS);

                $base = Str::slug("{$nombre} {$apellido}", '.');
                $username = $base;
                for ($n = 2; isset($usernames[$username]); $n++) {
                    $username = $base . $n;
                }
                $usernames[$username] = true;

                $proporcion = (mt_rand() / mt_getrandmax()) ** 1.7;
                $alta = $desde->copy()->addSeconds((int) ($proporcion * $desde->diffInSeconds($hasta)));

                $userId = DB::table('users')->insertGetId([
                    'name'              => $nombre,
                    'apellido'          => $apellido,
                    'username'          => $username,
                    'email'             => "{$username}@" . self::DOMINIO,
                    'email_verified_at' => $alta,
                    'password'          => $password,
                    'activo'            => true,
                    'role'              => 'cliente',
                    'created_at'        => $alta,
                    'updated_at'        => $alta,
                ]);

                $localidad = $localidades[mt_rand(0, $localidades->count() - 1)];

                DB::table('clientes')->insert([
                    'user_id'                 => $userId,
                    'fecha_nacimiento'        => Carbon::create(mt_rand(1968, 2005), mt_rand(1, 12), mt_rand(1, 28))->toDateString(),
                    'domicilio_calle'         => $this->elegir(self::CALLES),
                    'domicilio_numero'        => (string) mt_rand(100, 4800),
                    'localidad_id'            => $localidad->id,
                    'domicilio_codigo_postal' => $localidad->codigo_postal,
                    'created_at'              => $alta,
                    'updated_at'              => $alta,
                ]);
            }
        });

        $this->command->info(self::CANTIDAD . ' clientes creados. Contraseña de todos: ' . self::PASSWORD);
    }

    private function elegir(array $lista): string
    {
        return $lista[mt_rand(0, count($lista) - 1)];
    }
}
