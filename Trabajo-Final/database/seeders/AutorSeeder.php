<?php

namespace Database\Seeders;

use App\Models\Autor;
use Database\Seeders\Concerns\UsaAdministrador;
use Illuminate\Database\Seeder;

class AutorSeeder extends Seeder
{
    use UsaAdministrador;

    /**
     * [nombre, apellido, país de origen, fecha de nacimiento]
     *
     * Las fechas marcadas con "≈" son aproximadas: de esos autores no hay una fecha
     * de nacimiento pública, así que se usa el 1 de enero de un año estimado
     * (la columna es obligatoria). Las demás son las fechas reales.
     */
    private const AUTORES = [
        ['Robert C.', 'Martin', 'Estados Unidos', '1952-12-05'],
        ['David', 'Thomas', 'Reino Unido', '1956-01-01'],            // ≈
        ['Andrew', 'Hunt', 'Estados Unidos', '1964-01-01'],          // ≈
        ['Martin', 'Fowler', 'Reino Unido', '1963-12-18'],
        ['Steve', 'McConnell', 'Estados Unidos', '1962-01-01'],      // ≈
        ['Michael', 'Feathers', 'Estados Unidos', '1965-01-01'],     // ≈
        ['Kent', 'Beck', 'Estados Unidos', '1961-03-31'],
        ['Eric', 'Freeman', 'Estados Unidos', '1965-01-01'],         // ≈
        ['Elisabeth', 'Robson', 'Estados Unidos', '1966-01-01'],     // ≈
        ['Eric', 'Evans', 'Estados Unidos', '1962-01-01'],           // ≈
        ['Martin', 'Kleppmann', 'Alemania', '1983-01-01'],           // ≈
        ['Aditya', 'Bhargava', 'Estados Unidos', '1988-01-01'],      // ≈
        ['Steven', 'Skiena', 'Estados Unidos', '1961-01-30'],
        ['Jon', 'Bentley', 'Estados Unidos', '1953-02-20'],
        ['Gayle', 'Laakmann McDowell', 'Estados Unidos', '1982-01-01'], // ≈
        ['Harold', 'Abelson', 'Estados Unidos', '1947-04-26'],
        ['Gerald Jay', 'Sussman', 'Estados Unidos', '1947-02-08'],
        ['Julie', 'Sussman', 'Estados Unidos', '1948-01-01'],        // ≈
        ['Brian', 'Kernighan', 'Canadá', '1942-01-01'],              // ≈ (enero de 1942)
        ['Dennis', 'Ritchie', 'Estados Unidos', '1941-09-09'],
        ['Joshua', 'Bloch', 'Estados Unidos', '1961-08-28'],
        ['Kathy', 'Sierra', 'Estados Unidos', '1957-01-01'],         // ≈
        ['Bert', 'Bates', 'Estados Unidos', '1950-01-01'],           // ≈
        ['Trisha', 'Gee', 'Reino Unido', '1980-01-01'],              // ≈
        ['Luciano', 'Ramalho', 'Brasil', '1964-01-01'],              // ≈
        ['Eric', 'Matthes', 'Estados Unidos', '1972-01-01'],         // ≈ (año real)
        ['Al', 'Sweigart', 'Estados Unidos', '1984-01-01'],          // ≈
        ['Alan A. A.', 'Donovan', 'Estados Unidos', '1975-01-01'],   // ≈
        ['Steve', 'Klabnik', 'Estados Unidos', '1986-01-01'],        // ≈
        ['Carol', 'Nichols', 'Estados Unidos', '1983-01-01'],        // ≈
        ['Marijn', 'Haverbeke', 'Países Bajos', '1984-01-01'],       // ≈
        ['Douglas', 'Crockford', 'Estados Unidos', '1955-01-01'],    // ≈
        ['Alex', 'Banks', 'Estados Unidos', '1980-01-01'],           // ≈
        ['Eve', 'Porcello', 'Estados Unidos', '1985-01-01'],         // ≈
        ['Matt', 'Stauffer', 'Estados Unidos', '1985-01-01'],        // ≈
        ['Alan', 'Beaulieu', 'Estados Unidos', '1965-01-01'],        // ≈
        ['Charles', 'Petzold', 'Estados Unidos', '1953-02-02'],
        ['Frederick P.', 'Brooks', 'Estados Unidos', '1931-04-19'],
        ['Gene', 'Kim', 'Estados Unidos', '1971-01-01'],             // ≈
        ['Kevin', 'Behr', 'Estados Unidos', '1965-01-01'],           // ≈
        ['George', 'Spafford', 'Estados Unidos', '1968-01-01'],      // ≈
        ['Andrew S.', 'Tanenbaum', 'Estados Unidos', '1944-03-16'],
        ['David J.', 'Wetherall', 'Australia', '1968-01-01'],        // ≈
        ['Abraham', 'Silberschatz', 'Israel', '1947-01-01'],         // ≈
        ['Henry F.', 'Korth', 'Estados Unidos', '1955-01-01'],       // ≈
        ['S.', 'Sudarshan', 'India', '1962-01-01'],                  // ≈
    ];

    public function run(): void
    {
        foreach (self::AUTORES as [$nombre, $apellido, $pais, $fecha]) {
            $this->crearSiNoExiste(
                Autor::class,
                ['nombre' => $nombre, 'apellido' => $apellido],
                ['pais_origen' => $pais, 'fecha_nacimiento' => $fecha],
            );
        }
    }
}
