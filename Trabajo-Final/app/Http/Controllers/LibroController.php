<?php

namespace App\Http\Controllers;


use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;
use App\Models\Autor;
use App\Models\Categoria;
use App\Models\Editorial;
use App\Models\Libro;
use App\Models\Pais;
use App\Models\Subcategoria;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use App\Enums\EstadoFactura;
use App\Models\DetalleFactura;
use App\Models\Factura;
use App\Services\AvisoLibros;


class LibroController extends Controller
{
    public function index() {
        $libros = Libro::with([
            'categoria_perteneciente',
            'subcategoria_perteneciente',
            'editorial_perteneciente',
            'autor_origen',
            'autor_secundario',
            'autor_secundario2',
        ])->orderBy('id')
        ->get();
         $autores = Autor::all();
         $editoriales = Editorial::all();
         $categorias = Categoria::all();
         $subcategorias = Subcategoria::all();
         $paises = config('countries');
         $idiomas = config('languages');
        return view('listarLibros', compact('libros','autores','editoriales',
        'paises',
        'categorias',
        'subcategorias','idiomas'));
    }


      public function index_api(){
        $libros = $this->librosVisibles()
            ->addSelect([
                'vendidos' => DetalleFactura::selectRaw('COALESCE(SUM(cantidad), 0)')
                    ->whereColumn('libro', 'libros.id')
                    ->whereIn('factura', Factura::select('id')->whereIn('estado', EstadoFactura::pagados())),
            ])
            ->orderByDesc('vendidos')
            ->orderByDesc('id') 
            ->get()
            ->map(fn (Libro $libro) => $this->formatoTienda($libro));

        return response()->json($libros, 200);
    }


    public function show_api(int $libro){
        $encontrado = $this->librosVisibles()->find($libro);

        if (!$encontrado) {
            return response()->json(['message' => 'Libro no encontrado.'], 404);
        }
        $autorId = $encontrado->autor;
        $delAutor = $this->librosVisibles()
            ->whereKeyNot($encontrado->id)
            ->where(fn ($q) => $q->where('autor', $autorId)->orWhere('autor2', $autorId)->orWhere('autor3', $autorId))
            ->orderByRaw('stock <= 0')   
            ->orderBy('nombre')
            ->limit(12)
            ->get();

        $deLaEditorial = $this->librosVisibles()
            ->whereKeyNot($encontrado->id)
            ->whereNotIn('id', $delAutor->pluck('id'))
            ->where('editorial', $encontrado->editorial)
            ->orderByRaw('stock <= 0')
            ->orderBy('nombre')
            ->limit(12)
            ->get();

        return response()->json(array_merge($this->formatoTienda($encontrado), [
                'descripcion'    => $encontrado->descripcion,
                'autores'        => $encontrado->getAutores(),
                'idioma_nombre'  => config("languages.{$encontrado->idioma}", $encontrado->idioma),
                'pais_origen'    => $encontrado->pais_origen,
                'pais_impresion' => $encontrado->pais_impresion,
                'relacionados'   => [
                    'autor' => [
                        'nombre' => trim($encontrado->autor_origen->apellido . ' ' . $encontrado->autor_origen->nombre),
                        'libros' => $delAutor->map(fn (Libro $l) => $this->formatoTienda($l)),
                    ],
                    'editorial' => [
                        'nombre' => $encontrado->editorial_perteneciente->nombre,
                        'libros' => $deLaEditorial->map(fn (Libro $l) => $this->formatoTienda($l)),
                    ],
                ],
            ]));
    }


    private function librosVisibles(){
        return Libro::visibles()->with([
            'categoria_perteneciente',
            'subcategoria_perteneciente',
            'editorial_perteneciente',
            'autor_origen',
            'autor_secundario',
            'autor_secundario2',
        ]);
    }

    private function formatoTienda(Libro $libro): array
    {
        return [
            'id'                  => $libro->id,
            'nombre'              => $libro->nombre,
            'idioma'              => $libro->idioma,
            'stock'               => (int) $libro->stock,
            'sin_stock'           => $libro->stock <= 0,
            'edicion'             => $libro->edicion,
            'anio_publicacion'    => $libro->anio_publicacion,
            'precio'              => (float) $libro->precio,
            'categoria'           => $libro->categoria_perteneciente->nombre,
            'subcategoria'        => $libro->subcategoria_perteneciente->nombre,
            'editorial'           => $libro->editorial_perteneciente->nombre,
            'autor'               => implode(', ', $libro->getAutores()),
            'imagen_original'     => $libro->imagen_original,
            'imagen_referencia_2' => $libro->imagen_referencia_2,
            'imagen_referencia_3' => $libro->imagen_referencia_3,
        ];
    }

    
    public function store(Request $request) {
        $this->limpiarDescripcion($request);

        $imagen = ['file', 'image', 'mimes:jpg,jpeg,png,webp', 'mimetypes:image/jpeg,image/png,image/webp', 'max:5120'];
        $paises  = collect(config('countries'))->values()->all();
        $idiomas = array_keys(config('languages'));

        $request->validateWithBag('agregarLibro', [
            'nombre'           => [
                'required', 'string', 'max:255', "regex:/^[\p{L}\p{N}¡¿.][\p{L}\p{N}\s'’.,:;!?¡¿+#\/&()-]*$/u",
                function ($attribute, $value, $fail) use ($request) {
                    $existe = Libro::whereRaw('LOWER(nombre) = ?', [mb_strtolower(trim($value))])
                        ->where('idioma', $request->idioma)
                        ->where('categoria', $request->categoria)
                        ->where('subcategoria', $request->subcategoria)
                        ->where('editorial', $request->editorial)
                        ->where('autor', $request->autor)
                        ->where('autor2', $request->autor2 ?: null)
                        ->where('autor3', $request->autor3 ?: null)
                        ->where('pais_origen', $request->pais_origen)
                        ->where('pais_impresion', $request->pais_impresion)
                        ->where('edicion', $request->edicion)
                        ->where('anio_publicacion', $request->anio_publicacion)
                        ->exists();
                    if ($existe) {
                        $fail('Ya existe un libro con esos mismos datos.');
                    }
                },
            ],
            'categoria'        => ['required', 'exists:categorias,id'],
            'subcategoria'     => ['required', 'exists:subcategorias,id'],
            'editorial'        => ['required', 'exists:editoriales,id'],
            'autor'            => ['required', 'exists:autores,id', 'different:autor2', 'different:autor3'],
            'autor2'           => ['nullable', 'exists:autores,id', 'different:autor'],
            'autor3'           => ['nullable', 'exists:autores,id', 'different:autor', 'different:autor2'],
            'edicion'          => ['required', 'integer', 'min:1'],
            'anio_publicacion' => ['required', 'integer', 'min:1000', 'max:' . date('Y')],
            'stock'            => ['required', 'integer', 'min:0'],
            'precio'           => ['required', 'numeric', 'min:0'],
            'descripcion'      => ['nullable', 'string', 'max:5000'],
            'idioma'         => ['required', Rule::in($idiomas)],
            'pais_origen'    => ['required', Rule::in($paises)],
            'pais_impresion' => ['required', Rule::in($paises)],
            'imagen_original'      => array_merge(['required'], $imagen),
            'imagen_referencia_2'  => array_merge(['nullable'], $imagen),
            'imagen_referencia_3'  => array_merge(['nullable'], $imagen),
        ], [
            'required'  => 'Este campo es obligatorio.',
            'exists'    => 'La opción seleccionada no es válida.',
            'integer'   => 'Debe ser un número entero.',
            'numeric'   => 'Debe ser un número.',
            'min'       => 'El valor mínimo permitido es :min.',
            'nombre.max'   => 'El nombre no puede superar los 255 caracteres.',
            'nombre.regex' => "El nombre solo puede tener letras, números, espacios y los signos ' . , : ; ! ? ¡ ¿ - + # / & ( ), y debe empezar con una letra, un número, ¡, ¿ o un punto.",
            'anio_publicacion.max' => 'El año no puede ser mayor al actual.',
            'autor.different'  => 'Los autores no pueden repetirse.',
            'autor2.different' => 'Los autores no pueden repetirse.',
            'autor3.different' => 'Los autores no pueden repetirse.',
            'imagen_original.required' => 'Debe seleccionar una imagen principal.',
            'idioma.in'         => 'El idioma seleccionado no es válido.',
            'pais_origen.in'    => 'El país de origen seleccionado no es válido.',
            'pais_impresion.in' => 'El país de impresión seleccionado no es válido.',
            '*.image'     => 'El archivo debe ser una imagen.',
            '*.mimes'     => 'Solo se permiten imágenes JPG, PNG o WEBP.',
            '*.mimetypes' => 'Solo se permiten imágenes JPG, PNG o WEBP.',
            'descripcion.max'    => 'La descripción no puede superar los 5000 caracteres.',
            'descripcion.string' => 'La descripción debe ser un texto.',
            '*.max'       => 'La imagen no puede superar los 5 MB.',
            '*.uploaded'  => 'No se pudo subir la imagen (puede ser demasiado pesada).',
        ]);

        $libro = new Libro(); 
        $libro->nombre = $request->nombre; 
        $libro->stock = $request->stock;
        $libro->autor = $request->autor;
        $libro->autor2 = $request->autor2 ?: null;
        $libro->autor3 = $request->autor3 ?: null;
        
        $libro->idioma = $request->idioma;
        $libro->editorial = $request->editorial; 
        $libro->pais_origen = $request->pais_origen; 
        $libro->pais_impresion = $request->pais_impresion; 
        $libro->edicion = $request->edicion;
        $libro->anio_publicacion = $request->anio_publicacion;
        $libro->precio = $request->precio;
        $libro->descripcion = $request->descripcion;
        $libro->categoria = $request->categoria; 
        $libro->subcategoria = $request->subcategoria;
        $libro->usuario_creacion = Auth::id();
        $libro->usuario_modificacion = Auth::id();
        $libro->activo = true;

        $cloudinaryImagen = $request->file('imagen_original')->storeOnCloudinary('libros');
        $libro->imagen_original = $cloudinaryImagen->getSecurePath();
        $libro->imagen_original_public_id = $cloudinaryImagen->getPublicId();

        if ($request->hasFile('imagen_referencia_2')) {
            $cloudinaryRef2 = $request->file('imagen_referencia_2')->storeOnCloudinary('libros');
            $libro->imagen_referencia_2 = $cloudinaryRef2->getSecurePath();
            $libro->imagen_referencia_2_public_id = $cloudinaryRef2->getPublicId();

        }

        if ($request->hasFile('imagen_referencia_3')) {
            $cloudinaryRef3 = $request->file('imagen_referencia_3')->storeOnCloudinary('libros');
            $libro->imagen_referencia_3 = $cloudinaryRef3->getSecurePath();
            $libro->imagen_referencia_3_public_id = $cloudinaryRef3->getPublicId();

        }
        
        $libro->save();

        AvisoLibros::nuevo($libro);

        return redirect() ->back() -> with('success', 'Libro creado exitosamente');
    }


    public function create() {
        $autores = Autor::all();
        $editoriales = Editorial::all();
        $paises = config('countries');
        $categorias = Categoria::all();
        $subcategorias = Subcategoria::all();
        return view('agregarLibro', compact('paises','editoriales','autores', 'paises','categorias','subcategorias'));
    }


    public function edit(Libro $libro) {
        $paises = Pais::all();
        $editoriales = Editorial::all();
        $autores = Autor::all();
        $categorias = Categoria::all();
        $subcategorias = Subcategoria::all();
        return view('modificarLibro', ['libro'=> $libro, 'paises'=>$paises, 'editoriales' => $editoriales, 'autores' => $autores
    , 'categorias' => $categorias, 'subcategorias' => $subcategorias]);
    }

    
    public function update(Request $request, Libro $libro) {
        $this->limpiarDescripcion($request);
        $imagen = ['file', 'image', 'mimes:jpg,jpeg,png,webp', 'mimetypes:image/jpeg,image/png,image/webp', 'max:5120'];
        $paises  = collect(config('countries'))->values()->all();
        $idiomas = array_keys(config('languages'));

        $request->validateWithBag('editarLibro', [
            'nombre'           => [
                'required', 'string', 'max:255', "regex:/^[\p{L}\p{N}¡¿.][\p{L}\p{N}\s'’.,:;!?¡¿+#\/&()-]*$/u",
                function ($attribute, $value, $fail) use ($request, $libro) {
                    $existe = Libro::whereRaw('LOWER(nombre) = ?', [mb_strtolower(trim($value))])
                        ->where('idioma', $request->idioma)
                        ->where('categoria', $request->categoria)
                        ->where('subcategoria', $request->subcategoria)
                        ->where('editorial', $request->editorial)
                        ->where('autor', $request->autor)
                        ->where('autor2', $request->autor2 ?: null)
                        ->where('autor3', $request->autor3 ?: null)
                        ->where('pais_origen', $request->pais_origen)
                        ->where('pais_impresion', $request->pais_impresion)
                        ->where('edicion', $request->edicion)
                        ->where('anio_publicacion', $request->anio_publicacion)
                        ->where('id', '!=', $libro->id)
                        ->exists();
                    if ($existe) {
                        $fail('Ya existe un libro con esos mismos datos.');
                    }
                },
            ],
            'categoria'        => ['required', 'exists:categorias,id'],
            'subcategoria'     => ['required', 'exists:subcategorias,id'],
            'editorial'        => ['required', 'exists:editoriales,id'],
            'autor'            => ['required', 'exists:autores,id', 'different:autor2', 'different:autor3'],
            'autor2'           => ['nullable', 'exists:autores,id', 'different:autor'],
            'autor3'           => ['nullable', 'exists:autores,id', 'different:autor', 'different:autor2'],
            'edicion'          => ['required', 'integer', 'min:1'],
            'nombre.max'   => 'El nombre no puede superar los 255 caracteres.',
            'nombre.regex' => "El nombre solo puede tener letras, números, espacios y los signos ' . , : ; ! ? ¡ ¿ - + # / & ( ), y debe empezar con una letra, un número, ¡, ¿ o un punto.",
            'anio_publicacion' => ['required', 'integer', 'min:1000', 'max:' . date('Y')],
            'stock'            => ['required', 'integer', 'min:0'],
            'precio'           => ['required', 'numeric', 'min:0'],
            'descripcion'      => ['nullable', 'string', 'max:5000'],
            'idioma'         => ['required', Rule::in($idiomas)],
            'pais_origen'    => ['required', Rule::in($paises)],
            'pais_impresion' => ['required', Rule::in($paises)],
            'imagen_original'      => array_merge(['nullable'], $imagen),
            'imagen_referencia_2'  => array_merge(['nullable'], $imagen),
            'imagen_referencia_3'  => array_merge(['nullable'], $imagen),
        ], [
            'required'  => 'Este campo es obligatorio.',
            'exists'    => 'La opción seleccionada no es válida.',
            'integer'   => 'Debe ser un número entero.',
            'numeric'   => 'Debe ser un número.',
            'min'       => 'El valor mínimo permitido es :min.',
            'anio_publicacion.max' => 'El año no puede ser mayor al actual.',
            'autor.different'  => 'Los autores no pueden repetirse.',
            'autor2.different' => 'Los autores no pueden repetirse.',
            'autor3.different' => 'Los autores no pueden repetirse.',
            'idioma.in'         => 'El idioma seleccionado no es válido.',
            'pais_origen.in'    => 'El país de origen seleccionado no es válido.',
            'pais_impresion.in' => 'El país de impresión seleccionado no es válido.',
            'descripcion.max'    => 'La descripción no puede superar los 5000 caracteres.',
            'descripcion.string' => 'La descripción debe ser un texto.',
            '*.image'     => 'El archivo debe ser una imagen.',
            '*.mimes'     => 'Solo se permiten imágenes JPG, PNG o WEBP.',
            '*.mimetypes' => 'Solo se permiten imágenes JPG, PNG o WEBP.',
            '*.max'       => 'La imagen no puede superar los 5 MB.',
            '*.uploaded'  => 'No se pudo subir la imagen (puede ser demasiado pesada).',
        ]);

        $libro->nombre = $request->nombre; 
        $libro->stock = $request->stock;
        $libro->autor = $request->autor;
        $libro->autor2 = $request->autor2 ?: null;
        $libro->autor3 = $request->autor3 ?: null;
        
        $libro->idioma = $request->idioma;
        $libro->editorial = $request->editorial; 
        $libro->pais_origen = $request->pais_origen; 
        $libro->pais_impresion = $request->pais_impresion; 
        $libro->edicion = $request->edicion;
        $libro->anio_publicacion = $request->anio_publicacion;
        $libro->precio = $request->precio;
        $libro->descripcion = $request->descripcion;
        $libro->categoria = $request->categoria; 
        $libro->subcategoria = $request->subcategoria;
        $libro->usuario_modificacion = Auth::id();

        $aBorrar = [];   
        $subidas = []; 

        if ($request->hasFile('imagen_original')) {
            $subida = $request->file('imagen_original')->storeOnCloudinary('libros');
            $subidas[] = $subida->getPublicId();
            if ($libro->imagen_original_public_id) {
                $aBorrar[] = $libro->imagen_original_public_id;
            }
            $libro->imagen_original = $subida->getSecurePath();
            $libro->imagen_original_public_id = $subida->getPublicId();
        }

        foreach ([2, 3] as $n) {
            $campo    = "imagen_referencia_$n";
            $publicId = "{$campo}_public_id";

            if ($request->hasFile($campo)) {
                $subida = $request->file($campo)->storeOnCloudinary('libros');
                $subidas[] = $subida->getPublicId();
                if ($libro->$publicId) {
                    $aBorrar[] = $libro->$publicId;
                }
                $libro->$campo    = $subida->getSecurePath();
                $libro->$publicId = $subida->getPublicId();

            } elseif ($request->boolean("eliminar_$campo")) {
                if ($libro->$publicId) {
                    $aBorrar[] = $libro->$publicId;
                }
                $libro->$campo    = null;
                $libro->$publicId = null;
            }
        }

        $volvioStock = (int) $libro->getOriginal('stock') <= 0 && (int) $libro->stock > 0;

        try {
            $libro->save();
        } catch (\Throwable $error) {
            foreach ($subidas as $id) {
                try {
                    Cloudinary::destroy($id);
                } catch (\Throwable $e) {
                    report($e);
                }
            }
            throw $error;
        }

        foreach ($aBorrar as $id) {
            try {
                Cloudinary::destroy($id);
            } catch (\Throwable $error) {
                report($error);
            }
        }
        if ($volvioStock) {
             AvisoLibros::disponible($libro, 'stock');
        }

        return redirect()->back()->with('success', 'Libro modificado exitosamente');
    }

    public function delete(Libro $libro) {
        $libro->activo = false;
        $libro->usuario_modificacion = Auth::id();
        $libro->save();
        return redirect() -> route('libros.index');
    }

    public function activar(Libro $libro)
    {
        $libro->activo = true;
        $libro->usuario_modificacion = Auth::id();
        $libro->save();
        AvisoLibros::disponible($libro, 'activo');

        return redirect()->route('libros.index')->with('success', 'Categoria reactivada correctamente');
    }

    private function limpiarDescripcion(Request $request): void{
        if ($request->filled('descripcion')) {
            $descripcion = str_replace(["\r\n", "\r"], "\n", $request->descripcion);
            $descripcion = preg_replace("/\n{3,}/", "\n\n", $descripcion);
            $request->merge(['descripcion' => trim($descripcion)]);
        }
    }

}
