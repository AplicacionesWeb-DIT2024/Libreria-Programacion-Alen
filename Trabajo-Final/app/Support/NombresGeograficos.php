<?php

namespace App\Support;


class NombresGeograficos
{
    private const ALIAS_PROVINCIAS = [
        'tierra del fuego antartida e islas del atlantico sur' => 'tierra del fuego',
        'capital federal' => 'ciudad autonoma de buenos aires',
        'caba' => 'ciudad autonoma de buenos aires',
    ];

    private const NOMBRE_TIENDA = [
        'tierra del fuego' => 'Tierra del Fuego',
    ];

    private const ABREVIATURAS = [
        '/\bgral\.?\s*/u' => 'general ',
        '/\bpte\.?\s*/u' => 'presidente ',
        '/\bcnel\.?\s*/u' => 'coronel ',
        '/\bcmte\.?\s*/u' => 'comandante ',
        '/\bdr\.?\s*/u' => 'doctor ',
        '/\bsta\.?\s*/u' => 'santa ',
        '/\bsto\.?\s*/u' => 'santo ',
        '/\bpto\.?\s*/u' => 'puerto ',
    ];

    private const MINUSCULAS = ['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'en'];

    public static function normalizar(?string $texto): string
    {
        $t = mb_strtolower(trim((string) $texto));
        $t = strtr($t, ['á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u', 'ü' => 'u', 'à' => 'a', 'è' => 'e']);
        $t = preg_replace(array_keys(self::ABREVIATURAS), array_values(self::ABREVIATURAS), $t);
        $t = preg_replace('/[^\p{L}\d]+/u', ' ', $t); 
        return trim(preg_replace('/\s+/', ' ', $t));
    }

    public static function normalizarProvincia(?string $nombre): string
    {
        $n = self::normalizar($nombre);
        $n = preg_replace('/^provincia de /', '', $n);
        return self::ALIAS_PROVINCIAS[$n] ?? $n;
    }

    public static function titulo(string $nombre): string
    {
        $nombre = trim(preg_replace('/\s+/u', ' ', $nombre));
        if ($nombre !== mb_strtoupper($nombre)) {
            return $nombre;
        }

        $palabras = explode(' ', mb_convert_case(mb_strtolower($nombre), MB_CASE_TITLE));
        foreach ($palabras as $i => $palabra) {
            if ($i > 0 && in_array(mb_strtolower($palabra), self::MINUSCULAS, true)) {
                $palabras[$i] = mb_strtolower($palabra);
            }
        }
        return implode(' ', $palabras);
    }

    public static function nombreProvincia(string $nombreOficial): string
    {
        return self::NOMBRE_TIENDA[self::normalizarProvincia($nombreOficial)] ?? self::titulo($nombreOficial);
    }
}
