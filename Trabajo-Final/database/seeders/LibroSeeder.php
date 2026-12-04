<?php

namespace Database\Seeders;

use App\Models\Autor;
use App\Models\Categoria;
use App\Models\Editorial;
use App\Models\Libro;
use App\Models\Subcategoria;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;
use Database\Seeders\Concerns\UsaAdministrador;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class LibroSeeder extends Seeder
{
    use UsaAdministrador;

   
    private const LIBROS = [
        [
            'nombre' => 'Código limpio', 'isbn' => '9788441532106', 'idioma' => 'es',
            'autores' => [['Robert C.', 'Martin']],
            'editorial' => 'Anaya Multimedia', 'edicion' => 1, 'anio' => 2012,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'España',
            'categoria' => 'Desarrollo de software', 'subcategoria' => 'Buenas prácticas',
            'precio' => 89000, 'stock' => 14,
            'descripcion' => 'Edición en español de Clean Code. Muestra, con ejemplos en Java, cómo escribir código legible y fácil de mantener: nombres con significado, funciones cortas, manejo de errores y pruebas. Incluye casos prácticos de limpieza de código real.',
        ],
        [
            'nombre' => 'The Clean Coder', 'isbn' => '9780137081073', 'idioma' => 'en',
            'autores' => [['Robert C.', 'Martin']],
            'editorial' => 'Prentice Hall', 'edicion' => 1, 'anio' => 2011,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Desarrollo de software', 'subcategoria' => 'Buenas prácticas',
            'precio' => 98000, 'stock' => 8,
            'descripcion' => 'Un código de conducta para programadores profesionales. Trata cómo decir que no, cómo estimar, cómo manejar la presión y los plazos, y por qué la práctica deliberada y las pruebas son parte del oficio.',
        ],
        [
            'nombre' => 'El programador pragmático', 'isbn' => '9788441545878', 'idioma' => 'es',
            'autores' => [['David', 'Thomas'], ['Andrew', 'Hunt']],
            'editorial' => 'Anaya Multimedia', 'edicion' => 2, 'anio' => 2022,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'España',
            'categoria' => 'Desarrollo de software', 'subcategoria' => 'Buenas prácticas',
            'precio' => 92000, 'stock' => 10,
            'descripcion' => 'Edición especial por el 20.º aniversario de un clásico. Reúne consejos prácticos sobre responsabilidad profesional, diseño flexible, automatización, estimaciones y trabajo en equipo, aplicables a cualquier lenguaje.',
        ],
        [
            'nombre' => 'Refactoring', 'isbn' => '9780134757599', 'idioma' => 'en',
            'autores' => [['Martin', 'Fowler']],
            'editorial' => 'Addison-Wesley', 'edicion' => 2, 'anio' => 2018,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Desarrollo de software', 'subcategoria' => 'Buenas prácticas',
            'precio' => 135000, 'stock' => 6,
            'descripcion' => 'Segunda edición, con ejemplos en JavaScript. Presenta un catálogo de refactorizaciones para mejorar el diseño del código existente en pasos pequeños y seguros, y explica cómo detectar los "malos olores" que las piden.',
        ],
        [
            'nombre' => 'Code Complete', 'isbn' => '9780735619678', 'idioma' => 'en',
            'autores' => [['Steve', 'McConnell']],
            'editorial' => 'Microsoft Press', 'edicion' => 2, 'anio' => 2004,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Desarrollo de software', 'subcategoria' => 'Buenas prácticas',
            'precio' => 145000, 'stock' => 5,
            'descripcion' => 'Una guía extensa sobre la construcción de software: diseño de rutinas, uso de variables, estructuras de control, depuración, rendimiento y calidad. Basada en investigación y en la experiencia de proyectos reales.',
        ],
        [
            'nombre' => 'Clean Architecture', 'isbn' => '9780134494166', 'idioma' => 'en',
            'autores' => [['Robert C.', 'Martin']],
            'editorial' => 'Prentice Hall', 'edicion' => 1, 'anio' => 2017,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Desarrollo de software', 'subcategoria' => 'Arquitectura y diseño',
            'precio' => 112000, 'stock' => 9,
            'descripcion' => 'Principios para organizar sistemas de software de forma que sean fáciles de cambiar: los principios SOLID aplicados a componentes, la regla de dependencia y la separación entre reglas de negocio y detalles como la base de datos o la interfaz.',
        ],
        [
            'nombre' => 'Head First Design Patterns', 'isbn' => '9781492078005', 'idioma' => 'en',
            'autores' => [['Eric', 'Freeman'], ['Elisabeth', 'Robson']],
            'editorial' => "O'Reilly Media", 'edicion' => 2, 'anio' => 2020,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Desarrollo de software', 'subcategoria' => 'Arquitectura y diseño',
            'precio' => 125000, 'stock' => 7,
            'descripcion' => 'Explica los patrones de diseño más usados (Strategy, Observer, Decorator, Factory, entre otros) con un enfoque visual y lleno de ejemplos, para entender cuándo y por qué aplicar cada uno.',
        ],
        [
            'nombre' => 'Domain-Driven Design', 'isbn' => '9780321125217', 'idioma' => 'en',
            'autores' => [['Eric', 'Evans']],
            'editorial' => 'Addison-Wesley', 'edicion' => 1, 'anio' => 2003,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Desarrollo de software', 'subcategoria' => 'Arquitectura y diseño',
            'precio' => 140000, 'stock' => 0,
            'descripcion' => 'La obra que dio origen al diseño guiado por el dominio. Propone construir el software alrededor de un modelo del negocio compartido con los expertos, con conceptos como lenguaje ubicuo, entidades, agregados y contextos delimitados.',
        ],
        [
            'nombre' => 'Working Effectively with Legacy Code', 'isbn' => '9780131177055', 'idioma' => 'en',
            'autores' => [['Michael', 'Feathers']],
            'editorial' => 'Prentice Hall', 'edicion' => 1, 'anio' => 2004,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Desarrollo de software', 'subcategoria' => 'Testing',
            'precio' => 128000, 'stock' => 4,
            'descripcion' => 'Técnicas concretas para modificar código heredado sin romperlo: cómo romper dependencias, poner el código bajo pruebas y hacer cambios de manera segura en sistemas grandes y sin documentación.',
        ],
        [
            'nombre' => 'Test-Driven Development: By Example', 'isbn' => '9780321146533', 'idioma' => 'en',
            'autores' => [['Kent', 'Beck']],
            'editorial' => 'Addison-Wesley', 'edicion' => 1, 'anio' => 2002,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Desarrollo de software', 'subcategoria' => 'Testing',
            'precio' => 99000, 'stock' => 11,
            'descripcion' => 'Introducción práctica al desarrollo guiado por pruebas, de la mano de su creador. A través de dos ejemplos desarrollados paso a paso, muestra el ciclo de escribir una prueba que falla, hacerla pasar y refactorizar.',
        ],
        [
            'nombre' => 'The Mythical Man-Month', 'isbn' => '9780201835953', 'idioma' => 'en',
            'autores' => [['Frederick P.', 'Brooks']],
            // Edición del 20.º aniversario
            'editorial' => 'Addison-Wesley', 'edicion' => 2, 'anio' => 1995,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Desarrollo de software', 'subcategoria' => 'Gestión de proyectos',
            'precio' => 88000, 'stock' => 6,
            'descripcion' => 'Ensayos clásicos sobre la gestión de proyectos de software. Incluye la famosa ley de Brooks (agregar gente a un proyecto atrasado lo atrasa más) y el ensayo "No Silver Bullet".',
        ],
        [
            'nombre' => 'The Phoenix Project', 'isbn' => '9780988262508', 'idioma' => 'en',
            'autores' => [['Gene', 'Kim'], ['Kevin', 'Behr'], ['George', 'Spafford']],
            'editorial' => 'IT Revolution Press', 'edicion' => 1, 'anio' => 2013,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Desarrollo de software', 'subcategoria' => 'Gestión de proyectos',
            'precio' => 76000, 'stock' => 0,
            'descripcion' => 'Una novela sobre un gerente de tecnología que debe rescatar un proyecto crítico. A través de la historia presenta las ideas de DevOps: flujo de trabajo, retroalimentación rápida y aprendizaje continuo.',
        ],

        [
            'nombre' => 'Grokking Algorithms', 'isbn' => '9781617292231', 'idioma' => 'en',
            'autores' => [['Aditya', 'Bhargava']],
            'editorial' => 'Manning', 'edicion' => 1, 'anio' => 2016,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Algoritmos', 'subcategoria' => 'Algoritmos y estructuras de datos',
            'precio' => 82000, 'stock' => 15,
            'descripcion' => 'Una introducción ilustrada a los algoritmos más comunes: búsqueda binaria, ordenamiento, recursión, tablas hash, grafos y programación dinámica. Ideal para quienes empiezan, con ejemplos en Python.',
        ],
        [
            'nombre' => 'The Algorithm Design Manual', 'isbn' => '9783030542559', 'idioma' => 'en',
            'autores' => [['Steven', 'Skiena']],
            'editorial' => 'Springer', 'edicion' => 3, 'anio' => 2020,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Suiza',
            'categoria' => 'Algoritmos', 'subcategoria' => 'Algoritmos y estructuras de datos',
            'precio' => 165000, 'stock' => 3,
            'descripcion' => 'Combina la teoría del diseño de algoritmos con un catálogo de problemas reales y cómo resolverlos. Muy usado para preparar entrevistas técnicas y como referencia en el trabajo diario.',
        ],
        [
            'nombre' => 'Programming Pearls', 'isbn' => '9780201657883', 'idioma' => 'en',
            'autores' => [['Jon', 'Bentley']],
            'editorial' => 'Addison-Wesley', 'edicion' => 2, 'anio' => 1999,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Algoritmos', 'subcategoria' => 'Algoritmos y estructuras de datos',
            'precio' => 79000, 'stock' => 5,
            'descripcion' => 'Columnas breves sobre cómo pensar problemas de programación: definir bien el problema, elegir estructuras de datos, estimar costos y escribir código correcto. Cada capítulo termina con ejercicios.',
        ],
        [
            'nombre' => 'Cracking the Coding Interview', 'isbn' => '9780984782857', 'idioma' => 'en',
            'autores' => [['Gayle', 'Laakmann McDowell']],
            'editorial' => 'CareerCup', 'edicion' => 6, 'anio' => 2015,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Algoritmos', 'subcategoria' => 'Entrevistas técnicas',
            'precio' => 95000, 'stock' => 18,
            'descripcion' => 'Guía para preparar entrevistas técnicas en empresas de tecnología, con 189 problemas de programación resueltos y explicados, y consejos sobre cómo encarar cada etapa del proceso de selección.',
        ],
        [
            'nombre' => 'Structure and Interpretation of Computer Programs', 'isbn' => '9780262510875', 'idioma' => 'en',
            'autores' => [['Harold', 'Abelson'], ['Gerald Jay', 'Sussman'], ['Julie', 'Sussman']],
            'editorial' => 'MIT Press', 'edicion' => 2, 'anio' => 1996,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Algoritmos', 'subcategoria' => 'Fundamentos de la computación',
            'precio' => 118000, 'stock' => 4,
            'descripcion' => 'El texto del curso introductorio del MIT. Usa el lenguaje Scheme para enseñar abstracción, recursión, estado, intérpretes y compiladores. Un clásico para entender la programación desde sus fundamentos.',
        ],

        [
            'nombre' => 'El lenguaje de programación C', 'isbn' => '9789688802052', 'idioma' => 'es',
            'autores' => [['Brian', 'Kernighan'], ['Dennis', 'Ritchie']],
            'editorial' => 'Prentice Hall Hispanoamericana', 'edicion' => 2, 'anio' => 1991,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'México',
            'categoria' => 'Lenguajes de programación', 'subcategoria' => 'C',
            'precio' => 58000, 'stock' => 7,
            'descripcion' => 'La referencia clásica del lenguaje C, escrita por sus creadores, en la traducción de la segunda edición basada en el estándar ANSI. Cubre tipos, punteros, estructuras, entrada y salida y la interfaz con UNIX.',
        ],
        [
            'nombre' => 'Effective Java', 'isbn' => '9780134685991', 'idioma' => 'en',
            'autores' => [['Joshua', 'Bloch']],
            'editorial' => 'Addison-Wesley', 'edicion' => 3, 'anio' => 2018,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Lenguajes de programación', 'subcategoria' => 'Java',
            'precio' => 115000, 'stock' => 9,
            'descripcion' => 'Noventa recomendaciones concretas para escribir mejor código Java, actualizadas para Java 7, 8 y 9: creación de objetos, genéricos, enums, lambdas, streams, concurrencia y serialización.',
        ],
        [
            'nombre' => 'Head First Java', 'isbn' => '9781491910771', 'idioma' => 'en',
            'autores' => [['Kathy', 'Sierra'], ['Bert', 'Bates'], ['Trisha', 'Gee']],
            'editorial' => "O'Reilly Media", 'edicion' => 3, 'anio' => 2022,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Lenguajes de programación', 'subcategoria' => 'Java',
            'precio' => 120000, 'stock' => 12,
            'descripcion' => 'Introducción a Java y a la programación orientada a objetos con un estilo muy visual, ejercicios y juegos. La tercera edición cubre las versiones modernas del lenguaje, incluidas lambdas y streams.',
        ],
        [
            'nombre' => 'Curso intensivo de Python', 'isbn' => '9788441543348', 'idioma' => 'es',
            'autores' => [['Eric', 'Matthes']],
            'editorial' => 'Anaya Multimedia', 'edicion' => 2, 'anio' => 2021,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'España',
            'categoria' => 'Lenguajes de programación', 'subcategoria' => 'Python',
            'precio' => 72000, 'stock' => 20,
            'descripcion' => 'Introducción práctica a Python basada en proyectos. La primera parte enseña los fundamentos del lenguaje y la segunda los aplica en tres proyectos: un videojuego, visualizaciones de datos y una aplicación web.',
        ],
        [
            'nombre' => 'Fluent Python', 'isbn' => '9781492056355', 'idioma' => 'en',
            'autores' => [['Luciano', 'Ramalho']],
            'editorial' => "O'Reilly Media", 'edicion' => 2, 'anio' => 2022,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Lenguajes de programación', 'subcategoria' => 'Python',
            'precio' => 148000, 'stock' => 5,
            'descripcion' => 'Para quienes ya programan en Python y quieren aprovecharlo a fondo: modelo de datos, estructuras, funciones como objetos, tipado, decoradores, iteradores, concurrencia y metaprogramación.',
        ],
        [
            'nombre' => 'Automate the Boring Stuff with Python', 'isbn' => '9781593279929', 'idioma' => 'en',
            'autores' => [['Al', 'Sweigart']],
            'editorial' => 'No Starch Press', 'edicion' => 2, 'anio' => 2019,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Lenguajes de programación', 'subcategoria' => 'Python',
            'precio' => 86000, 'stock' => 13,
            'descripcion' => 'Enseña Python a personas sin experiencia, con un objetivo práctico: automatizar tareas repetitivas como renombrar archivos, completar planillas, extraer datos de páginas web o enviar correos.',
        ],
        [
            'nombre' => 'Eloquent JavaScript', 'isbn' => '9781593279509', 'idioma' => 'en',
            'autores' => [['Marijn', 'Haverbeke']],
            'editorial' => 'No Starch Press', 'edicion' => 3, 'anio' => 2018,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Lenguajes de programación', 'subcategoria' => 'JavaScript',
            'precio' => 84000, 'stock' => 10,
            'descripcion' => 'Una introducción profunda a JavaScript y a la programación en general. Recorre el lenguaje, el navegador y Node.js, con proyectos como un lenguaje de programación propio y un juego de plataformas.',
        ],
        [
            'nombre' => 'JavaScript: The Good Parts', 'isbn' => '9780596517748', 'idioma' => 'en',
            'autores' => [['Douglas', 'Crockford']],
            'editorial' => "O'Reilly Media", 'edicion' => 1, 'anio' => 2008,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Lenguajes de programación', 'subcategoria' => 'JavaScript',
            'precio' => 68000, 'stock' => 6,
            'descripcion' => 'Un libro breve que separa lo mejor de JavaScript de sus partes problemáticas: funciones, objetos, prototipos, clausuras y expresiones regulares, y qué conviene evitar.',
        ],
        [
            'nombre' => 'The Go Programming Language', 'isbn' => '9780134190440', 'idioma' => 'en',
            'autores' => [['Alan A. A.', 'Donovan'], ['Brian', 'Kernighan']],
            'editorial' => 'Addison-Wesley', 'edicion' => 1, 'anio' => 2015,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Lenguajes de programación', 'subcategoria' => 'Go',
            'precio' => 110000, 'stock' => 6,
            'descripcion' => 'La referencia completa de Go, con ejemplos claros y ejercicios: tipos, funciones, métodos, interfaces, goroutines, canales, paquetes y pruebas.',
        ],
        [
            'nombre' => 'The Rust Programming Language', 'isbn' => '9781718503106', 'idioma' => 'en',
            'autores' => [['Steve', 'Klabnik'], ['Carol', 'Nichols']],
            'editorial' => 'No Starch Press', 'edicion' => 2, 'anio' => 2023,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Lenguajes de programación', 'subcategoria' => 'Rust',
            'precio' => 105000, 'stock' => 8,
            'descripcion' => 'El libro oficial de Rust. Explica el sistema de propiedad y préstamos, los tipos, el manejo de errores, los traits y la concurrencia segura, con proyectos que se construyen a lo largo de los capítulos.',
        ],

        // ───────────── Desarrollo web ─────────────
        [
            'nombre' => 'Learning React', 'isbn' => '9781492051725', 'idioma' => 'en',
            'autores' => [['Alex', 'Banks'], ['Eve', 'Porcello']],
            'editorial' => "O'Reilly Media", 'edicion' => 2, 'anio' => 2020,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Desarrollo web', 'subcategoria' => 'Frontend',
            'precio' => 108000, 'stock' => 9,
            'descripcion' => 'Introducción moderna a React basada en componentes funcionales y hooks. Cubre el manejo de estado, formularios, carga de datos, pruebas y el enrutamiento de aplicaciones.',
        ],
        [
            // El título real lleva "&", que el formulario del panel no admite en el nombre.
            'nombre' => 'Laravel: Up and Running', 'isbn' => '9781098153267', 'idioma' => 'en',
            'autores' => [['Matt', 'Stauffer']],
            'editorial' => "O'Reilly Media", 'edicion' => 3, 'anio' => 2023,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Desarrollo web', 'subcategoria' => 'Backend',
            'precio' => 132000, 'stock' => 7,
            'descripcion' => 'Una guía completa del framework Laravel: rutas, controladores, Blade, Eloquent, autenticación, colas, eventos, pruebas y APIs, con explicaciones sobre cómo encajan todas las piezas.',
        ],

        // ───────────── Bases de datos ─────────────
        [
            'nombre' => 'Learning SQL', 'isbn' => '9781492057611', 'idioma' => 'en',
            'autores' => [['Alan', 'Beaulieu']],
            'editorial' => "O'Reilly Media", 'edicion' => 3, 'anio' => 2020,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Bases de datos', 'subcategoria' => 'SQL',
            'precio' => 98000, 'stock' => 11,
            'descripcion' => 'Aprendizaje progresivo de SQL: consultas, filtros, uniones, subconsultas, agrupamiento, funciones de ventana, índices y transacciones, con ejemplos sobre una base de datos de muestra.',
        ],
        [
            'nombre' => 'Fundamentos de bases de datos', 'isbn' => '9788448146443', 'idioma' => 'es',
            'autores' => [['Abraham', 'Silberschatz'], ['Henry F.', 'Korth'], ['S.', 'Sudarshan']],
            'editorial' => 'McGraw-Hill Interamericana', 'edicion' => 5, 'anio' => 2006,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'España',
            'categoria' => 'Bases de datos', 'subcategoria' => 'Diseño y teoría',
            'precio' => 95000, 'stock' => 5,
            'descripcion' => 'Texto universitario de referencia sobre bases de datos: modelo relacional, SQL, diseño entidad-relación, normalización, almacenamiento, indexación, transacciones y control de concurrencia.',
        ],
        [
            'nombre' => 'Designing Data-Intensive Applications', 'isbn' => '9781449373320', 'idioma' => 'en',
            'autores' => [['Martin', 'Kleppmann']],
            'editorial' => "O'Reilly Media", 'edicion' => 1, 'anio' => 2017,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Bases de datos', 'subcategoria' => 'Sistemas de datos',
            'precio' => 155000, 'stock' => 6,
            'descripcion' => 'Explica cómo funcionan por dentro los sistemas que guardan y procesan datos: modelos de datos, motores de almacenamiento, replicación, particionado, transacciones, consistencia y procesamiento por lotes y en flujo.',
        ],

        [
            'nombre' => 'Sistemas operativos modernos', 'isbn' => '9786074420463', 'idioma' => 'es',
            'autores' => [['Andrew S.', 'Tanenbaum']],
            'editorial' => 'Pearson Educación', 'edicion' => 3, 'anio' => 2009,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'México',
            'categoria' => 'Sistemas y redes', 'subcategoria' => 'Sistemas operativos',
            'precio' => 98000, 'stock' => 4,
            'descripcion' => 'Clásico universitario sobre sistemas operativos: procesos e hilos, administración de memoria, sistemas de archivos, entrada y salida, interbloqueos, multimedia, seguridad y casos de estudio de Linux y Windows.',
        ],
        [
            'nombre' => 'Redes de computadoras', 'isbn' => '9786073208178', 'idioma' => 'es',
            'autores' => [['Andrew S.', 'Tanenbaum'], ['David J.', 'Wetherall']],
            'editorial' => 'Pearson Educación', 'edicion' => 5, 'anio' => 2012,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'México',
            'categoria' => 'Sistemas y redes', 'subcategoria' => 'Redes',
            'precio' => 102000, 'stock' => 6,
            'descripcion' => 'Introducción completa a las redes, organizada por capas: física, enlace de datos, red, transporte y aplicación, más un capítulo dedicado a la seguridad. Incluye redes inalámbricas, Internet y redes de igual a igual.',
        ],
        [
            'nombre' => 'Code: The Hidden Language of Computer Hardware and Software', 'isbn' => '9780137909100', 'idioma' => 'en',
            'autores' => [['Charles', 'Petzold']],
            'editorial' => 'Microsoft Press', 'edicion' => 2, 'anio' => 2022,
            'pais_origen' => 'Estados Unidos', 'pais_impresion' => 'Estados Unidos',
            'categoria' => 'Sistemas y redes', 'subcategoria' => 'Hardware',
            'precio' => 92000, 'stock' => 8,
            'descripcion' => 'Cuenta cómo funciona una computadora desde cero: del código Morse y los circuitos con relés hasta la memoria, el procesador y el software. No requiere conocimientos previos.',
        ],
    ];

    public function run(): void
    {
        $paises  = config('countries');
        $idiomas = array_keys(config('languages'));

        $creados = 0;
        $sinTapa = [];

        foreach (self::LIBROS as $datos) {
            $titulo = "{$datos['nombre']} ({$datos['edicion']}.ª ed.)";

            $existe = Libro::where('nombre', $datos['nombre'])
                ->where('edicion', $datos['edicion'])
                ->where('idioma', $datos['idioma'])
                ->exists();
            if ($existe) {
                $this->command->line("  Ya existe: {$titulo}");
                continue;
            }

            $this->validar($datos, $paises, $idiomas);

            $autores   = $this->idsAutores($datos['autores']);
            $editorial = Editorial::where('nombre', $datos['editorial'])->value('id')
                ?? throw new RuntimeException("Falta la editorial {$datos['editorial']}. Corra EditorialSeeder.");
            $categoria = Categoria::where('nombre', $datos['categoria'])->value('id')
                ?? throw new RuntimeException("Falta la categoría {$datos['categoria']}. Corra CategoriaSeeder.");
            $subcategoria = Subcategoria::where('categoria', $categoria)->where('nombre', $datos['subcategoria'])->value('id')
                ?? throw new RuntimeException("Falta la subcategoría {$datos['subcategoria']}. Corra CategoriaSeeder.");

            $tapa = $this->subirTapa($datos['isbn']);
            if (! $tapa) {
                $sinTapa[] = "{$titulo} — ISBN {$datos['isbn']}";
                continue;
            }

            $libro = new Libro();
            $libro->forceFill([
                'nombre'                    => $datos['nombre'],
                'idioma'                    => $datos['idioma'],
                'autor'                     => $autores[0],
                'autor2'                    => $autores[1] ?? null,
                'autor3'                    => $autores[2] ?? null,
                'stock'                     => $datos['stock'],
                'pais_origen'               => $datos['pais_origen'],
                'pais_impresion'            => $datos['pais_impresion'],
                'edicion'                   => $datos['edicion'],
                'anio_publicacion'          => $datos['anio'],
                'precio'                    => $datos['precio'],
                'descripcion'               => $datos['descripcion'],
                'categoria'                 => $categoria,
                'subcategoria'              => $subcategoria,
                'editorial'                 => $editorial,
                'imagen_original'           => $tapa['url'],
                'imagen_original_public_id' => $tapa['public_id'],
                'usuario_creacion'          => $this->adminId(),
                'usuario_modificacion'      => $this->adminId(),
                'activo'                    => true,
            ])->save();

            $creados++;
            $this->command->info("  Creado: {$titulo}");
        }

        $this->command->newLine();
        $this->command->info("Libros creados: {$creados}");

        if ($sinTapa) {
            $this->command->warn('No se encontró tapa para estos libros, así que no se crearon. Cárguelos a mano desde el panel:');
            foreach ($sinTapa as $libro) {
                $this->command->warn("  - {$libro}");
            }
        }
    }

    private function subirTapa(string $isbn): ?array
    {
        $url = "https://covers.openlibrary.org/b/isbn/{$isbn}-L.jpg?default=false";

        try {
            if (! Http::timeout(30)->get($url)->successful()) {
                return null;
            }

            $subida = Cloudinary::upload($url, [
                'folder'    => 'libros',
                'public_id' => "isbn-{$isbn}",
                'overwrite' => true,
            ]);

            return [
                'url'       => $subida->getSecurePath(),
                'public_id' => $subida->getPublicId(),
            ];
        } catch (\Throwable $e) {
            $this->command->warn("  No se pudo subir la tapa del ISBN {$isbn}: {$e->getMessage()}");
            return null;
        }
    }

    private function idsAutores(array $autores): array
    {
        return array_map(
            fn (array $autor) => Autor::where('nombre', $autor[0])->where('apellido', $autor[1])->value('id')
                ?? throw new RuntimeException("Falta el autor {$autor[0]} {$autor[1]}. Corra AutorSeeder."),
            $autores,
        );
    }

    private function validar(array $datos, array $paises, array $idiomas): void
    {
        $nombre = $datos['nombre'];

        if (! in_array($datos['idioma'], $idiomas, true)) {
            throw new RuntimeException("Idioma inválido en {$nombre}: {$datos['idioma']}");
        }
        foreach (['pais_origen', 'pais_impresion'] as $campo) {
            if (! in_array($datos[$campo], $paises, true)) {
                throw new RuntimeException("País inválido en {$nombre} ({$campo}): {$datos[$campo]}");
            }
        }
        if (count($datos['autores']) < 1 || count($datos['autores']) > 3) {
            throw new RuntimeException("{$nombre} tiene que tener entre 1 y 3 autores.");
        }
        if (! preg_match("/^[\p{L}\p{N}¡¿][\p{L}\p{N}\s'’.,:;!?¡¿-]*$/u", $nombre)) {
            throw new RuntimeException("El nombre \"{$nombre}\" no cumple la regla del formulario del panel.");
        }
    }
}
