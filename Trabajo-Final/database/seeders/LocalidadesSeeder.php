<?php

namespace Database\Seeders;

use App\Models\Localidad;
use App\Models\Provincia;
use App\Support\ArchivosGeograficos;
use App\Support\NombresGeograficos;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;


class LocalidadesSeeder extends Seeder
{
    public function run(): void
    {
        $georef = ArchivosGeograficos::leerGeoref(database_path('data/localidades.csv'));

        $rutaCp = database_path('data/AR.txt');
        $codigos = is_file($rutaCp) ? ArchivosGeograficos::leerCodigosPostales($rutaCp) : [];

        $rutaExtra = database_path('data/codigos_postales_extra.csv');
        if (is_file($rutaExtra)) {
            foreach (ArchivosGeograficos::leerCodigosExtra($rutaExtra) as $prov => $locs) {
                $codigos[$prov] = array_merge($codigos[$prov] ?? [], $locs);
            }
        }

        DB::transaction(function () use ($georef, $codigos) {
            foreach ($georef['provincias'] as $georefId => $nombre) {
                Provincia::updateOrCreate(['georef_id' => $georefId], ['nombre' => $nombre]);
            }
            $provincias = Provincia::pluck('id', 'georef_id');
            $nombresProv = Provincia::pluck('nombre', 'georef_id')
                ->map(fn ($n) => NombresGeograficos::normalizarProvincia($n));

            $ahora = now();
            $conCodigo = 0;
            $filas = array_map(function ($l) use ($provincias, $nombresProv, $codigos, $ahora, &$conCodigo) {
                $cp = ArchivosGeograficos::elegirCodigo(
                    $codigos[$nombresProv[$l['provincia_georef_id']]][NombresGeograficos::normalizar($l['nombre'])] ?? null,
                    $l['lat'],
                    $l['lon'],
                );
                if ($cp) {
                    $conCodigo++;
                }
                return [
                    'provincia_id' => $provincias[$l['provincia_georef_id']],
                    'georef_id' => $l['georef_id'],
                    'nombre' => $l['nombre'],
                    'departamento' => $l['departamento'],
                    'codigo_postal' => $cp,
                    'created_at' => $ahora,
                    'updated_at' => $ahora,
                ];
            }, $georef['localidades']);

            $actualizar = ['provincia_id', 'nombre', 'departamento', 'updated_at'];
            if ($codigos) {
                $actualizar[] = 'codigo_postal';
            }

            foreach (array_chunk($filas, 500) as $lote) {
                Localidad::upsert($lote, ['georef_id'], $actualizar);
            }

            $this->command?->info(sprintf(
                '%d provincias y %d localidades cargadas (%d con código postal sugerido).',
                count($georef['provincias']),
                count($filas),
                $conCodigo,
            ));
        });
    }
}
