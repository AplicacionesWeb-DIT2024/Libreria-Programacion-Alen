<?php

namespace Database\Seeders;

use App\Models\Editorial;
use Database\Seeders\Concerns\UsaAdministrador;
use Illuminate\Database\Seeder;

class EditorialSeeder extends Seeder
{
    use UsaAdministrador;

    /** [nombre, país] — los países tienen que estar escritos igual que en config/countries.php */
    private const EDITORIALES = [
        ['Addison-Wesley', 'Estados Unidos'],
        ['Prentice Hall', 'Estados Unidos'],
        ["O'Reilly Media", 'Estados Unidos'],
        ['No Starch Press', 'Estados Unidos'],
        ['Microsoft Press', 'Estados Unidos'],
        ['Manning', 'Estados Unidos'],
        ['MIT Press', 'Estados Unidos'],
        ['CareerCup', 'Estados Unidos'],
        ['IT Revolution Press', 'Estados Unidos'],
        ['Springer', 'Suiza'],
        ['Anaya Multimedia', 'España'],
        ['McGraw-Hill Interamericana', 'España'],
        ['Pearson Educación', 'México'],
        ['Prentice Hall Hispanoamericana', 'México'],
    ];

    public function run(): void
    {
        foreach (self::EDITORIALES as [$nombre, $pais]) {
            $this->crearSiNoExiste(Editorial::class, ['nombre' => $nombre], ['pais' => $pais]);
        }
    }
}
