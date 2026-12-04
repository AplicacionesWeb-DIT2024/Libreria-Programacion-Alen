<?php

namespace Database\Seeders;

use App\Models\Categoria;
use App\Models\Subcategoria;
use Database\Seeders\Concerns\UsaAdministrador;
use Illuminate\Database\Seeder;

class CategoriaSeeder extends Seeder
{
    use UsaAdministrador;

    /** Categoría => sus subcategorías */
    private const CATEGORIAS = [
        'Desarrollo de software' => ['Buenas prácticas', 'Arquitectura y diseño', 'Testing', 'Gestión de proyectos'],
        'Lenguajes de programación' => ['C', 'Java', 'Python', 'JavaScript', 'Go', 'Rust'],
        'Algoritmos' => ['Algoritmos y estructuras de datos', 'Entrevistas técnicas', 'Fundamentos de la computación'],
        'Desarrollo web' => ['Frontend', 'Backend'],
        'Bases de datos' => ['SQL', 'Diseño y teoría', 'Sistemas de datos'],
        'Sistemas y redes' => ['Sistemas operativos', 'Redes', 'Hardware'],
    ];

    public function run(): void
    {
        foreach (self::CATEGORIAS as $nombreCategoria => $subcategorias) {
            $categoria = $this->crearSiNoExiste(Categoria::class, ['nombre' => $nombreCategoria]);

            foreach ($subcategorias as $nombreSubcategoria) {
                $this->crearSiNoExiste(Subcategoria::class, [
                    'categoria' => $categoria->id,
                    'nombre'    => $nombreSubcategoria,
                ]);
            }
        }
    }
}
