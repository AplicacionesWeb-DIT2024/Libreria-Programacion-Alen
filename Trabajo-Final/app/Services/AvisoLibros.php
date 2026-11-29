<?php

namespace App\Services;

use App\Enums\Role;
use App\Models\Libro;
use App\Models\User;
use App\Notifications\LibroDisponible;
use App\Notifications\LibroNuevo;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Notification;

class AvisoLibros
{
  
    public static function disponible(Libro $libro, string $motivo = 'stock'): void{
        if ($libro->stock <= 0 || !Libro::visibles()->whereKey($libro->id)->exists()) {
            return;
        }

        try {
            $usuarios = $libro->deseadoPor()->where('users.activo', true)->get();
            Notification::send($usuarios, new LibroDisponible($libro, $motivo));
        } catch (\Throwable $error) {
            report($error);
        }
    }

  
    public static function nuevo(Libro $libro): void{
        if (!Libro::visibles()->whereKey($libro->id)->exists()) {
            return;
        }

        try {
            User::where('role', Role::Cliente)
                ->where('activo', true)
                ->whereHas('pushSubscriptions')
                ->chunkById(100, fn ($usuarios) => Notification::send($usuarios, new LibroNuevo($libro)));
        } catch (\Throwable $error) {
            report($error);
        }
    }

  
    public static function ocultosConStock(Builder $relacionados): array{
        return $relacionados
            ->where('libros.activo', true)
            ->where('stock', '>', 0)
            ->whereNotIn('libros.id', Libro::visibles()->select('libros.id'))
            ->pluck('libros.id')
            ->all();
    }

   
    public static function avisarLosQueVolvieron(array $ids): void{
        if (!$ids) {
            return;
        }

        try {
            Libro::visibles()
                ->whereIn('libros.id', $ids)
                ->where('stock', '>', 0)
                ->each(fn (Libro $libro) => self::disponible($libro, 'activo'));
        } catch (\Throwable $error) {
            report($error);
        }
    }
}