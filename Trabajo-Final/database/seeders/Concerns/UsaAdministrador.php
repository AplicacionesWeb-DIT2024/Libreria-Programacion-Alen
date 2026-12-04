<?php

namespace Database\Seeders\Concerns;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use RuntimeException;

trait UsaAdministrador
{
    private ?int $adminId = null;

    /**
     * Id del primer administrador, que queda como usuario de creación y modificación.
     */
    protected function adminId(): int
    {
        // Si en la tabla users la columna del rol se llama distinto (por ejemplo 'rol'), cambiala acá.
        return $this->adminId ??= User::query()
            ->whereIn('role', ['superadmin', 'admin'])
            ->orderBy('id')
            ->value('id')
            ?? throw new RuntimeException('No hay ningún administrador. Corra primero el seeder de usuarios.');
    }

    /**
     * Busca un registro por $buscar; si no existe, lo crea con $datos.
     * Así el seeder se puede correr más de una vez sin duplicar nada.
     */
    protected function crearSiNoExiste(string $modelo, array $buscar, array $datos = []): Model
    {
        $existente = $modelo::where($buscar)->first();
        if ($existente) {
            return $existente;
        }

        $nuevo = new $modelo();
        $nuevo->forceFill([
            ...$buscar,
            ...$datos,
            'usuario_creacion'     => $this->adminId(),
            'usuario_modificacion' => $this->adminId(),
            'activo'               => true,
        ])->save();

        return $nuevo;
    }
}
