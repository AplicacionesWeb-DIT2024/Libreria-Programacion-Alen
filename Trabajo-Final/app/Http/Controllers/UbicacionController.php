<?php

namespace App\Http\Controllers;

use App\Models\Provincia;
use Illuminate\Http\JsonResponse;


class UbicacionController extends Controller
{
    private const CACHE = 'public, max-age=604800';

    public function provincias(): JsonResponse
    {
        $provincias = Provincia::orderBy('nombre')->get(['id', 'nombre']);

        return response()->json($provincias)->header('Cache-Control', self::CACHE);
    }

    public function localidades(Provincia $provincia): JsonResponse
    {
        $localidades = $provincia->localidades()
            ->orderBy('nombre')
            ->get(['id', 'nombre', 'departamento', 'codigo_postal']);

        return response()->json($localidades)->header('Cache-Control', self::CACHE);
    }
}
