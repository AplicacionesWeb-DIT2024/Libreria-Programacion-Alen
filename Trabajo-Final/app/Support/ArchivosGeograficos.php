<?php

namespace App\Support;

use RuntimeException;


class ArchivosGeograficos
{
  
    public static function leerGeoref(string $ruta): array
    {
        $filas = self::leerCsv($ruta);

        $provincias = [];
        $localidades = [];
        $vistas = [];

        foreach ($filas as $fila) {
            $id = self::campo($fila, ['id', 'localidad_id']);
            $nombre = self::campo($fila, ['nombre', 'localidad_nombre']);
            $provId = self::campo($fila, ['provincia_id']);
            $provNombre = self::campo($fila, ['provincia_nombre']);
            $depto = self::campo($fila, ['departamento_nombre']);
            $lat = self::campo($fila, ['centroide_lat', 'lat']);
            $lon = self::campo($fila, ['centroide_lon', 'lon']);

            if (! $id || ! $nombre || ! $provId || ! $provNombre) {
                continue;
            }

            $provincias[$provId] ??= NombresGeograficos::nombreProvincia($provNombre);

            $nombre = NombresGeograficos::titulo($nombre);
            $depto = $depto ? NombresGeograficos::titulo($depto) : null;

            $clave = $provId . '|' . NombresGeograficos::normalizar($nombre) . '|' . NombresGeograficos::normalizar($depto);
            if (isset($vistas[$clave])) {
                continue;
            }
            $vistas[$clave] = true;

            $localidades[] = [
                'georef_id' => (string) $id,
                'provincia_georef_id' => (string) $provId,
                'nombre' => $nombre,
                'departamento' => $depto,
                'lat' => is_numeric($lat) ? (float) $lat : null,
                'lon' => is_numeric($lon) ? (float) $lon : null,
            ];
        }

        if (! $localidades) {
            throw new RuntimeException("No se encontraron localidades en {$ruta}. ¿Es el CSV de localidades de Georef?");
        }

        return ['provincias' => $provincias, 'localidades' => $localidades];
    }

   
    public static function leerCodigosPostales(string $ruta): array
    {
        $codigos = [];
        $archivo = fopen($ruta, 'r');
        if (! $archivo) {
            throw new RuntimeException("No se pudo abrir {$ruta}");
        }

        while (($linea = fgets($archivo)) !== false) {
            $c = explode("\t", rtrim($linea, "\r\n"));
            if (count($c) < 4 || ! preg_match('/(\d{4})/', $c[1], $m)) {
                continue;
            }
            $prov = NombresGeograficos::normalizarProvincia($c[3]);
            $candidato = [
                'cp' => $m[1],
                'lat' => isset($c[9]) && is_numeric($c[9]) ? (float) $c[9] : null,
                'lon' => isset($c[10]) && is_numeric($c[10]) ? (float) $c[10] : null,
            ];

            $exacto = NombresGeograficos::normalizar($c[2]);
            $sinParentesis = NombresGeograficos::normalizar(preg_replace('/\s*\(.*$/u', '', $c[2]));

            $codigos[$prov][$exacto]['exactos'][] = $candidato;
            if ($sinParentesis !== '' && $sinParentesis !== $exacto) {
                $codigos[$prov][$sinParentesis]['aproximados'][] = $candidato;
            }
        }
        fclose($archivo);

        return $codigos;
    }

    
    public static function elegirCodigo(?array $entrada, ?float $lat, ?float $lon): ?string
    {
        if (! $entrada) {
            return null;
        }
        $candidatos = ! empty($entrada['exactos']) ? $entrada['exactos'] : ($entrada['aproximados'] ?? []);
        $distintos = array_unique(array_column($candidatos, 'cp'));

        if (count($distintos) === 1) {
            return $distintos[0];
        }
        if ($lat === null || $lon === null) {
            return null;
        }

        $mejor = null;
        $menor = INF;
        foreach ($candidatos as $c) {
            if ($c['lat'] === null || $c['lon'] === null) {
                continue;
            }
            $dx = ($c['lon'] - $lon) * 111.32 * cos(deg2rad($lat));
            $dy = ($c['lat'] - $lat) * 110.57;
            $km = sqrt($dx * $dx + $dy * $dy);
            if ($km < $menor) {
                $menor = $km;
                $mejor = $c['cp'];
            }
        }

        return $menor <= 60 ? $mejor : null;
    }

   
    public static function leerCodigosExtra(string $ruta): array
    {
        $codigos = [];
        foreach (self::leerCsv($ruta) as $fila) {
            $cp = preg_match('/^\d{4}$/', trim($fila['codigo_postal'] ?? '')) ? trim($fila['codigo_postal']) : null;
            if (! $cp || empty($fila['provincia']) || empty($fila['localidad'])) {
                continue;
            }
            $prov = NombresGeograficos::normalizarProvincia($fila['provincia']);
            $loc = NombresGeograficos::normalizar($fila['localidad']);
            $codigos[$prov][$loc] = ['exactos' => [['cp' => $cp, 'lat' => null, 'lon' => null]]];
        }
        return $codigos;
    }

    private static function leerCsv(string $ruta): array
    {
        $archivo = fopen($ruta, 'r');
        if (! $archivo) {
            throw new RuntimeException("No se pudo abrir {$ruta}");
        }

        $encabezado = fgetcsv($archivo, 0, ',', '"', '\\');
        if (! $encabezado) {
            throw new RuntimeException("{$ruta} está vacío");
        }
        $encabezado[0] = preg_replace('/^\xEF\xBB\xBF/', '', $encabezado[0]);
        $encabezado = array_map(fn ($h) => trim(mb_strtolower($h)), $encabezado);

        $filas = [];
        while (($valores = fgetcsv($archivo, 0, ',', '"', '\\')) !== false) {
            if (count($valores) === count($encabezado)) {
                $filas[] = array_combine($encabezado, $valores);
            }
        }
        fclose($archivo);

        return $filas;
    }

    private static function campo(array $fila, array $nombres): ?string
    {
        foreach ($nombres as $n) {
            if (isset($fila[$n]) && trim($fila[$n]) !== '') {
                return trim($fila[$n]);
            }
        }
        return null;
    }
}
