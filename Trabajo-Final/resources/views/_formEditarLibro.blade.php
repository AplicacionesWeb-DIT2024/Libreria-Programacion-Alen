<form id="formEditarLibro" method="POST" enctype="multipart/form-data" novalidate action="{{ old('libro_id') ? route('libros.update', old('libro_id')) : '' }}">
    @csrf
    @method('PUT')
    <input type="hidden" name="libro_id" id="editar_libro_id" value="{{ old('libro_id') }}">
    <div class="mb-4">
        <h5 class="mb-3">
            <i class="fas fa-book"></i> Información General
        </h5>
        <hr class="mb-3">
        <div class="alert alert-info d-flex align-items-start gap-2 py-2" role="note">
            <i class="fas fa-info-circle mt-1"></i>
            <div>
                Para cambiar el autor de un libro, el nuevo autor ya tiene que estar cargado.
                Si todavía no existe, puede agregarlo desde el
                <a href="{{ route('autores.index') }}" class="alert-link">listado de autores</a>.
            </div>
        </div>
        <div class="row">
            <div class="col-12 col-lg-6">

                <div class="form-group">
                    <label for="editar_nombre"><i class="fa-solid fa-book"></i> Nombre del libro</label>
                    <input type="text" class="form-control" data-field="nombre" id="editar_nombre" name="nombre" maxlength="255" value="{{ old('nombre') }}" required>
                    <small id="editar_nombre-help" class="form-text text-muted" aria-live="polite"> Debe empezar con una letra, un número, un signo de exclamación, uno de interrogación o un punto.</small>
                    @include('_campoError', ['campo' => 'nombre', 'bag' => 'editarLibro'])
                </div>

                <div class="form-group mt-3 mb-3">
                    <label for="editar_autor">Autor principal</label>
                    <select class="form-control select2" id="editar_autor" data-field = "autor" name="autor">
                        <option value=""></option>
                        @foreach ($autores as $autor)
                            <option value="{{ $autor->id }}" @selected(old('autor') == $autor->id)> {{$autor->apellido}}, {{ $autor->nombre }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'autor', 'bag' => 'editarLibro'])
                </div>
                

                <div class="form-group mt-3 mb-3">
                    <label for="editar_autor2">Autor secundario (opcional)</label>
                    <select class="form-control select2" id="editar_autor2" name="autor2" data-field = "autor2">
                        <option value=""></option>
                        @foreach ($autores as $autor)
                            <option value="{{ $autor->id }}" @selected(old('autor2') == $autor->id)>{{$autor->apellido}}, {{ $autor->nombre }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'autor2', 'bag' => 'editarLibro'])
                </div>
                

                <div class="form-group mt-3 mb-3">
                    <label for="editar_autor3">Autor secundario (opcional)</label>
                    <select class="form-control select2" id="editar_autor3" name="autor3" data-field = "autor3">
                        <option value=""></option>
                        @foreach ($autores as $autor)
                            <option value="{{ $autor->id }}" @selected(old('autor3') == $autor->id)>{{$autor->apellido}}, {{ $autor->nombre }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'autor3', 'bag' => 'editarLibro'])
                </div>

                <h5 class="mb-3 mt-3">
                    <i class="fas fa-tags"></i> Clasificación
                </h5>
                <hr class="mb-2">

                <div class="form-group mt-3 mb-3">
                    <label for="editar_idioma"><i class="fas fa-language"></i> Idioma</label>
                    <select class="form-control select2" id="editar_idioma" name="idioma" data-field = "idioma" required data-placeholder="Seleccione un idioma">
                        <option value=""></option>
                        @foreach ($idiomas as $codigo => $nombreIdioma)
                            <option value="{{ $codigo }}" @selected(old('idioma') == $codigo)>{{ $nombreIdioma }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'idioma', 'bag' => 'editarLibro'])
                </div>
                

                <div class="form-group mt-3 mb-3">
                    <label for="editar_categoria"><i class="fas fa-tag"></i> Categoría </label>
                    <select class="form-control select2" id="editar_categoria" name="categoria" data-field = "categoria" data-placeholder="Seleccione una categoria" required>
                        <option value=""></option>
                        @foreach ($categorias as $categoria)
                            <option value="{{ $categoria->id }}" @selected(old('categoria') == $categoria->id)>{{ $categoria->nombre }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'categoria', 'bag' => 'editarLibro'])
                </div>
               
                <div class="form-group mt-3 mb-3">
                    <label for="editar_subcategoria"> <i class="fas fa-bookmark"></i> Subcategoría </label>
                    <select class="form-control select2" id="editar_subcategoria" data-field = "subcategoria" name="subcategoria" required disabled>
                        <option value="">Seleccione primero una categoría</option>
                    </select>
                    @include('_campoError', ['campo' => 'subcategoria', 'bag' => 'editarLibro'])
                </div>
                
                <div class="form-group mt-3 mb-3">
                    <label for="editar_editorial">
                        <i class="fas fa-building"></i> Editorial
                    </label>
                    <select class="form-control select2" id="editar_editorial" data-field="editorial" name="editorial" required data-placeholder="Seleccione una editorial">
                        <option value=""></option>
                        @foreach ($editoriales as $editorial)
                            <option value="{{ $editorial->id }}"  @selected(old('editorial') == $editorial->id)>{{ $editorial->nombre }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'editorial', 'bag' => 'editarLibro'])
                </div>

                <div class="form-group mt-3 mb-3">
                    <label for="editar_descripcion"><i class="fas fa-align-left"></i> Descripción (opcional)</label>
                    <textarea class="form-control campo-descripcion" id="editar_descripcion" name="descripcion" data-field="descripcion"
                              rows="4" maxlength="5000" data-contador
                              placeholder="De qué trata, a quién está dirigido, qué temas cubre…"
                              aria-describedby="editar_descripcion-help editar_descripcion-contador">{{ old('descripcion') }}</textarea>
                    <div class="d-flex justify-content-between gap-2 mt-1">
                        <small id="editar_descripcion-help" class="form-text text-muted">Se muestra en la página del libro.</small>
                        <small id="editar_descripcion-contador" class="form-text text-muted text-nowrap" aria-live="polite">0 / 5000</small>
                    </div>
                    @include('_campoError', ['campo' => 'descripcion', 'bag' => 'editarLibro'])
                </div>
                

                <h5 class="mb-3 mt-3">
                    <i class="fas fa-globe-americas"></i> Ubicación
                </h5>
                <hr class="mb-4">

                <div class="form-group mt-3 mb-3">
                    <label for="editar_pais_origen"><i class="fas fa-flag"></i> País de origen</label>
                    <select class="form-control select2" name="pais_origen" data-placeholder="Seleccione un país" id="editar_pais_origen" data-field = "pais_origen" required>
                        <option value=""></option>
                        @foreach ($paises as $pais)
                            <option value="{{ $pais }}" @selected(old('pais_origen') == $pais)>{{ $pais }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'pais_origen', 'bag' => 'editarLibro'])
                </div>
                

                <div class="form-group mt-3 mb-3">
                    <label for="editar_pais_impresion"><i class="fas fa-print"></i> País donde se imprimió</label>
                    <select class="form-control select2" name="pais_impresion" id="editar_pais_impresion" data-placeholder="Seleccione un país" data-field = "pais_impresion" required>
                        <option value=""></option>
                        @foreach ($paises as $pais)
                            <option value="{{ $pais }}" @selected(old('pais_impresion') == $pais)>{{ $pais }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'pais_impresion', 'bag' => 'editarLibro'])
                </div>
                
            </div>
            <div class="col-12 col-lg-6"> 
                <h5 class="mb-3">
                    <i class="fas fa-info-circle"></i> Detalles de Edición
                </h5>
                <hr class="mb-4">

                <div class="form-group mt-3 mb-3">
                    <label for="editar_edicion"><i class="fas fa-layer-group"></i> Edición</label>
                    <input type="number" class="form-control" id="editar_edicion" data-field="edicion" name="edicion" min="1" value="{{ old('edicion') }}" required>
                    <small id="editar_edicion-help" class="form-text text-muted">Debe ser un número entero. El valor mínimo es el 1</small>
                    @include('_campoError', ['campo' => 'edicion', 'bag' => 'editarLibro'])
                </div>

                <div class="form-group mt-3 mb-3">
                    <label for="editar_anio_publicacion"><i class="fas fa-calendar-alt"></i> Año de publicación</label>
                    <input type="number" class="form-control" id="editar_anio_publicacion" data-field="anio_publicacion" name="anio_publicacion" min="1000" max="{{ date('Y') }}" value="{{ old('anio_publicacion') }}" required>
                    <small id="editar_anio_publicacion-help" class="form-text text-muted">El valor debe estar entre el año 1000 y {{ date('Y') }}.</small>
                    @include('_campoError', ['campo' => 'anio_publicacion', 'bag' => 'editarLibro'])
                </div>

                <h5 class="mb-3">
                    <i class="fas fa-boxes"></i> Inventario
                </h5>
                <hr class="mb-4">

                <div class="form-group mt-3 mb-3">
                    <label for="editar_stock"><i class="fas fa-cubes"></i> Stock disponible</label>
                    <input type="number" class="form-control" id="editar_stock" data-field="stock" name="stock" min="0" value="{{ old('stock') }}" required>
                    <small id="editar_stock-help" class="form-text text-muted">Debe ser un número entero. El valor mínimo es 0.</small>
                    @include('_campoError', ['campo' => 'stock', 'bag' => 'editarLibro'])
                </div>

                <div class="form-group mt-3 mb-3">
                    <label for="editar_precio"><i class="fas fa-dollar-sign"></i> Precio</label>
                    <input type="number" class="form-control" id="editar_precio" data-field="precio" name="precio" min="0" step="0.01" value="{{ old('precio') }}" required>
                    <small id="editar_precio-help" class="form-text text-muted">Ingrese el precio en pesos, sin puntos de miles. Puede tener hasta dos decimales, por ejemplo: 70000 o 70000,50.</small>
                    <small id="editar_precio-vista" class="form-text d-block fw-bold text-success" aria-live="polite"></small>
                    @include('_campoError', ['campo' => 'precio', 'bag' => 'editarLibro'])
                </div>

                <h5 class="mb-3">
                    <i class="fas fa-image"></i> Imágenes
                </h5>
                <hr class="mb-4">

                <div class="form-group mt-3 mb-3">
                    <label for="editar_imagen_original">Imagen principal</label>
                    <img data-preview="imagen_original" class="img-thumbnail d-block mb-2" style="display:none; max-height:120px;">
                    <input type="file" class="form-control" id="editar_imagen_original" data-field = "imagen_original" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" name="imagen_original">
                    <small id="editar_imagen_original-help" class="form-text text-muted">Dejar vacío para conservar la imagen actual. Formatos permitidos: JPG, PNG o WEBP. Máximo 5 MB.</small>
                    @include('_campoError', ['campo' => 'imagen_original', 'bag' => 'editarLibro'])
                </div>

                <div class="form-group mt-3 mb-3">
                    <label for="editar_imagen_referencia_2">Imagen de referencia 2 (opcional)</label>
                    <img data-preview="imagen_referencia_2" class="img-thumbnail d-block mb-2" style="display:none; max-height:120px;">
                    <div class="eliminar-wrapper form-check mb-2" style="display:none;">
                        <input type="checkbox" class="form-check-input chk-eliminar" id="editar_eliminar_imagen_referencia_2" name="eliminar_imagen_referencia_2" value="1">
                        <label class="form-check-label text-danger" for="editar_eliminar_imagen_referencia_2">
                            <i class="fas fa-trash-alt"></i> Eliminar esta imagen
                        </label>
                    </div>
                    <input type="file" class="form-control" id="editar_imagen_referencia_2" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"  data-field = "imagen_referencia_2" name="imagen_referencia_2">
                    <small id="editar_imagen_referencia_2-help" class="form-text text-muted">Formatos permitidos: JPG, PNG o WEBP. Máximo 5 MB.</small>
                    @include('_campoError', ['campo' => 'imagen_referencia_2', 'bag' => 'editarLibro'])
                </div>

                <div class="form-group mt-3 mb-3">
                    <label for="editar_imagen_referencia_3">Imagen de referencia 3 (opcional)</label>
                    <img data-preview="imagen_referencia_3" class="img-thumbnail d-block mb-2" style="display:none; max-height:120px;">
                    <div class="eliminar-wrapper form-check mb-2" style="display:none;">
                        <input type="checkbox" class="form-check-input chk-eliminar"
                            id="editar_eliminar_imagen_referencia_3"
                            name="eliminar_imagen_referencia_3" value="1">
                        <label class="form-check-label text-danger" for="editar_eliminar_imagen_referencia_3">
                            <i class="fas fa-trash-alt"></i> Eliminar esta imagen
                        </label>
                    </div>
                    <input type="file" class="form-control" id="editar_imagen_referencia_3" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" data-field = "imagen_referencia_3" name="imagen_referencia_3">
                    <small id="editar_imagen_referencia_3-help" class="form-text text-muted">Formatos permitidos: JPG, PNG o WEBP. Máximo 5 MB.</small>
                    @include('_campoError', ['campo' => 'imagen_referencia_3', 'bag' => 'editarLibro'])
                </div>
            </div>
        </div>
    </div>
</form>