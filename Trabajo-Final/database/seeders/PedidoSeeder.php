<?php

namespace Database\Seeders;

use App\Enums\EstadoFactura;
use App\Models\FacturaEstado;
use Carbon\Carbon;
use Database\Seeders\Concerns\UsaAdministrador;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PedidoSeeder extends Seeder
{
    use UsaAdministrador;

    private const DESDE = '2025-01-01';

    private const PEDIDOS_PRIMER_MES = 14;
    private const CRECIMIENTO_MENSUAL = 0.03;

    private const INFLACION_MENSUAL = 0.025;

    private const MINIMO_MES_ACTUAL = 10;

    private const TEMPORADA = [
        1 => 0.65, 2 => 0.60, 3 => 1.30, 4 => 1.05, 5 => 0.95, 6 => 0.90,
        7 => 1.15, 8 => 1.00, 9 => 1.00, 10 => 1.05, 11 => 1.10, 12 => 1.45,
    ];

    private const POPULARES = [
        'Cracking the Coding Interview'  => 10,
        'Curso intensivo de Python'      => 9,
        'Código limpio'                  => 8,
        'El programador pragmático'      => 7,
        'Grokking Algorithms'            => 6,
        'Learning SQL'                   => 5,
        'Clean Architecture'             => 5,
        'El lenguaje de programación C'  => 4,
        'Head First Design Patterns'     => 4,
        'Eloquent JavaScript'            => 4,
    ];

    public function run(): void
    {
        mt_srand(2026);
        $hoy = now();

        $clientes = $this->cargarClientes();
        if ($clientes->isEmpty()) {
            $this->command->error('No hay clientes de prueba. Corra primero ClienteSeeder.');
            return;
        }
        if (DB::table('facturas')->whereIn('cliente', $clientes->pluck('id'))->exists()) {
            $this->command->warn('Los pedidos de prueba ya existen; no se crean de nuevo.');
            return;
        }

        $libros = DB::table('libros')->where('activo', true)->get(['id', 'nombre', 'precio']);
        if ($libros->isEmpty()) {
            $this->command->error('No hay libros activos. Corra primero LibroSeeder.');
            return;
        }
        $pesoLibro = $libros->mapWithKeys(fn ($l) => [$l->id => self::POPULARES[$l->nombre] ?? mt_rand(1, 3)])->all();
        $libros = $libros->keyBy('id');

        $pesoCliente = $clientes->mapWithKeys(fn ($c) => [$c->id => [1, 1, 1, 2, 2, 3, 5][mt_rand(0, 6)]])->all();

        $cuenta = [];
        $detalles = [];
        $estados = [];

        DB::transaction(function () use ($hoy, $clientes, $libros, $pesoLibro, $pesoCliente, &$cuenta, &$detalles, &$estados) {
            $mes = Carbon::parse(self::DESDE)->startOfMonth();

            for ($i = 0; $mes->lte($hoy); $i++, $mes->addMonth()) {
                $esMesActual = $mes->isSameMonth($hoy);
                $diasHabilitados = $esMesActual ? $hoy->day : $mes->daysInMonth;

                $esperado = self::PEDIDOS_PRIMER_MES
                    * (1 + self::CRECIMIENTO_MENSUAL) ** $i
                    * self::TEMPORADA[$mes->month]
                    * (0.85 + mt_rand(0, 30) / 100); 

                if ($esMesActual) {
                    $esperado = max(self::MINIMO_MES_ACTUAL, $esperado * $diasHabilitados / $mes->daysInMonth);
                }

                $cantidad = (int) round($esperado);

                for ($p = 0; $p < $cantidad; $p++) {
                    $dia = ($esMesActual && $p < 2) ? $hoy->day : $this->elegirDia($mes, $diasHabilitados);
                    $momento = $this->elegirMomento($mes->copy()->day($dia), $hoy);

                    $cliente = $this->elegirCliente($clientes, $pesoCliente, $momento);
                    $historial = $this->armarHistorial($momento, $hoy, $cliente->id);
                    $ultimo    = end($historial);
                    $estado    = $ultimo['estado'];
                    $items   = $this->armarItems($libros, $pesoLibro, $momento, $hoy);

                    $facturaId = DB::table('facturas')->insertGetId([
                        'cliente'                 => $cliente->id,
                        'cantidadTotal'           => array_sum(array_column($items, 'cantidad')),
                        'precioTotal'             => array_sum(array_column($items, 'precio_total')),
                        'fecha'                   => $momento->toDateString(),
                        'hora'                    => $momento->format('H:i:s'),
                        'estado'                  => $estado,
                        'domicilio_calle'         => $cliente->domicilio_calle,
                        'domicilio_numero'        => $cliente->domicilio_numero,
                        'domicilio_localidad'     => $cliente->localidad,
                        'domicilio_provincia'     => $cliente->provincia,
                        'domicilio_codigo_postal' => $cliente->domicilio_codigo_postal,
                        'created_at'              => $momento,
                        'updated_at'              => $ultimo['created_at'],
                    ]);

                    foreach ($historial as $paso) {
                        $estados[] = $paso + ['factura_id' => $facturaId];
                    }

                    foreach ($items as $item) {
                        $detalles[] = $item + [
                            'factura'    => $facturaId,
                            'created_at' => $momento,
                            'updated_at' => $momento,
                        ];
                    }

                    $cuenta[$estado] = ($cuenta[$estado] ?? 0) + 1;
                }
            }

            foreach (array_chunk($detalles, 300) as $tanda) {
                DB::table('detalle_facturas')->insert($tanda);
            }

            foreach (array_chunk($estados, 300) as $tanda) {
                FacturaEstado::insert($tanda);
            }
        });

        $this->command->info('Pedidos creados: ' . array_sum($cuenta) . ' (' .
            collect($cuenta)->map(fn ($n, $estado) => "{$estado}: {$n}")->implode(', ') . ')');
        $this->command->info('Líneas de detalle: ' . count($detalles) . ' · Cambios de estado: ' . count($estados));
    }

    private function cargarClientes()
    {
        return DB::table('users')
            ->join('clientes', 'clientes.user_id', '=', 'users.id')
            ->join('localidades', 'localidades.id', '=', 'clientes.localidad_id')
            ->join('provincias', 'provincias.id', '=', 'localidades.provincia_id')
            ->where('users.role', 'cliente')
            ->where('users.email', 'like', '%@' . ClienteSeeder::DOMINIO)
            ->orderBy('users.created_at')
            ->get([
                'users.id', 'users.created_at',
                'clientes.domicilio_calle', 'clientes.domicilio_numero', 'clientes.domicilio_codigo_postal',
                'localidades.nombre as localidad', 'provincias.nombre as provincia',
            ]);
    }

    private function elegirDia(Carbon $mes, int $diasHabilitados): int
    {
        while (true) {
            $dia = mt_rand(1, $diasHabilitados);
            $esFinde = $mes->copy()->day($dia)->isWeekend();
            if (! $esFinde || mt_rand(1, 100) <= 70) {
                return $dia;
            }
        }
    }

    private function elegirMomento(Carbon $dia, Carbon $hoy): Carbon
    {
        $max = $dia->isSameDay($hoy) ? max(0, $hoy->hour * 60 + $hoy->minute - 1) : 23 * 60 + 59;
        $min = min(8 * 60, $max);

        return $dia->copy()->startOfDay()->addMinutes(mt_rand($min, $max))->addSeconds(mt_rand(0, 59));
    }

    private function elegirCliente($clientes, array $pesos, Carbon $momento): object
    {
        $habilitados = $clientes->filter(fn ($c) => Carbon::parse($c->created_at)->lte($momento));
        if ($habilitados->isEmpty()) {
            return $clientes->first();
        }

        $id = $this->sortear($habilitados->mapWithKeys(fn ($c) => [$c->id => $pesos[$c->id]])->all());
        return $habilitados->firstWhere('id', $id);
    }

   
    private function armarHistorial(Carbon $momento, Carbon $hoy, int $clienteId): array
    {
        $paso = fn (EstadoFactura $estado, Carbon $cuando, ?int $usuario) => [
            'estado'     => $estado->value,
            'user_id'    => $usuario,
            'created_at' => $cuando->copy(),
        ];

        $historial = [$paso(EstadoFactura::Pendiente, $momento, $clienteId)];
        $r = mt_rand(1, 100);

        if ($momento->isSameDay($hoy) && $r <= 50) {
            return $historial;
        }

        if (! $momento->isSameDay($hoy) && $r <= 10) {
            $cuando = $momento->copy()->addMinutes(mt_rand(30, 20 * 60));
            if ($cuando->gt($hoy)) {
                $cuando = $hoy->copy();
            }
            $historial[] = $paso(EstadoFactura::Cancelada, $cuando, mt_rand(1, 100) <= 60 ? null : $clienteId);
            return $historial;
        }

        $siguientes = [
            [EstadoFactura::Aceptada,          null,            [2, 30]],             // minutos después del pedido
            [EstadoFactura::EnPreparacion,     $this->adminId(), [2 * 60, 20 * 60]],
            [EstadoFactura::EnDistribucion,    $this->adminId(), [20 * 60, 48 * 60]],
            [EstadoFactura::RecibidoDomicilio, $this->adminId(), [48 * 60, 96 * 60]],
        ];

        $cuando = $momento->copy();
        foreach ($siguientes as [$estado, $usuario, [$min, $max]]) {
            $cuando->addMinutes(mt_rand($min, $max));
            if ($cuando->gt($hoy)) {
                break; // ese paso todavía no ocurrió
            }
            $historial[] = $paso($estado, $cuando, $usuario);
        }

        return $historial;
    }

    private function armarItems($libros, array $pesos, Carbon $momento, Carbon $hoy): array
    {
        $r = mt_rand(1, 100);
        $distintos = $r <= 55 ? 1 : ($r <= 85 ? 2 : 3);

        $mesesAtras = max(0, $momento->diffInMonths($hoy, true));
        $ajuste = (1 + self::INFLACION_MENSUAL) ** $mesesAtras;

        $items = [];
        $disponibles = $pesos;

        for ($k = 0; $k < $distintos && $disponibles; $k++) {
            $libroId = $this->sortear($disponibles);
            unset($disponibles[$libroId]); 

            $precio   = max(1000, round($libros[$libroId]->precio / $ajuste / 100) * 100);
            $cantidad = mt_rand(1, 100) <= 85 ? 1 : 2;

            $items[] = [
                'libro'                => $libroId,
                'precio_unitario'      => $precio,
                'cantidad'             => $cantidad,
                'precio_total'         => $precio * $cantidad,
            ];
        }

        return $items;
    }

    private function sortear(array $pesos): int
    {
        $total = array_sum($pesos);
        $r = mt_rand(1, $total);
        foreach ($pesos as $clave => $peso) {
            $r -= $peso;
            if ($r <= 0) {
                return $clave;
            }
        }
        return array_key_last($pesos);
    }
}