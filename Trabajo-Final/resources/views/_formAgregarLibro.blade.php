<form action="{{ route('libros.store') }}" method="POST" enctype="multipart/form-data" id="formAgregarLibro" novalidate>
    @csrf
    <div class="mb-4">
        <h5 class="mb-3">
            <i class="fas fa-book"></i> Información General
        </h5>

        <div class="alert alert-info d-flex align-items-start gap-2 py-2" role="note">
            <i class="fas fa-info-circle mt-1"></i>
            <div>
                Para crear un libro, su autor ya tiene que estar cargado. Si todavía no existe, puede agregarlo desde el
                <a href="{{ route('autores.index') }}" class="alert-link">listado de autores</a>.
            </div>
        </div>
        <hr class="mb-3">
        <div class="row">
            <div class="col-12 col-lg-6">

                <div class="form-group">
                    <label for="nombre"><i class="fa-solid fa-book"></i> Nombre del libro</label>
                    <input type="text" class="form-control" id="nombre" name="nombre" maxlength="255" value="{{ old('nombre') }}" required>
                    <small id="nombre-help" class="form-text text-muted" aria-live="polite">  Debe empezar con una letra, un número, un signo de exclamación, un signo de interrogación o un punto.</small>
                    @include('_campoError', ['campo' => 'nombre'])
                </div>

                <hr class="mb-2">
                <div class="form-group mt-3 mb-3">
                    <label for="autor">Autor principal</label>
                    <select class="form-control select2" id="autor" name="autor" required data-placeholder="Seleccione un autor">
                        <option value=""></option>
                        @foreach ($autores as $autor)
                            <option value="{{ $autor->id }}" @selected(old('autor') == $autor->id)>{{ $autor->apellido }}, {{ $autor->nombre }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'autor'])
                </div>

                <div class="form-group mt-3 mb-3">
                    <label for="autor2">Autor secundario (opcional)</label>
                    <select class="form-control select2" id="autor2" name="autor2">
                        <option value="">Ninguno</option>
                        @foreach ($autores as $autor)
                            <option value="{{ $autor->id }}" @selected(old('autor2') == $autor->id)>{{ $autor->apellido }}, {{ $autor->nombre }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'autor2'])
                </div>

                <div class="form-group mt-3 mb-3">
                    <label for="autor3">Autor secundario (opcional)</label>
                    <select class="form-control select2" id="autor3" name="autor3">
                        <option value="">Ninguno</option>
                        @foreach ($autores as $autor)
                            <option value="{{ $autor->id }}" @selected(old('autor3') == $autor->id)>{{ $autor->apellido }}, {{ $autor->nombre }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'autor3'])
                </div>

                <h5 class="mb-3 mt-3">
                    <i class="fas fa-tags"></i> Clasificación
                </h5>
                <hr class="mb-2">

                <div class="form-group mt-3 mb-3">
                    <label for="idioma"><i class="fas fa-language"></i> Idioma</label>
                    <select class="form-control select2" id="idioma" name="idioma" required data-placeholder="Seleccione un idioma">
                        <option value=""></option>
                        @foreach ($idiomas as $codigo => $nombreIdioma)
                            <option value="{{ $codigo }}" @selected(old('idioma') == $codigo)>{{ $nombreIdioma }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'idioma'])
                </div>

                 <div class="form-group mt-3 mb-3">
                    <label for="categoria"><i class="fas fa-tag"></i> Categoría</label>
                    <select class="form-control select2" id="categoria" name="categoria" data-placeholder="Seleccione una categoria" required>
                        <option value=""></option>
                        @foreach ($categorias as $categoria)
                            <option value="{{ $categoria->id }}" @selected(old('categoria') == $categoria->id)>{{ $categoria->nombre }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'categoria'])
                </div>

                <div class="form-group mt-3 mb-3">
                    <label for="subcategoria"><i class="fas fa-bookmark"></i> Subcategoría</label>
                    <select class="form-control select2" id="subcategoria" name="subcategoria" required disabled>
                        <option value="">Seleccione primero una categoría</option>
                    </select>
                    @include('_campoError', ['campo' => 'subcategoria'])
                </div>
                 <div class="form-group mt-3 mb-3">
                    <label for="editorial"><i class="fas fa-building"></i> Editorial</label>
                    <select class="form-control select2" id="editorial" name="editorial" required data-placeholder="Seleccione una editorial">
                        <option value=""></option>
                        @foreach ($editoriales as $editorial)
                            <option value="{{ $editorial->id }}" @selected(old('editorial') == $editorial->id)>{{ $editorial->nombre }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'editorial'])
                </div>
                
                <div class="form-group mt-3 mb-3">
                    <label for="descripcion"><i class="fas fa-align-left"></i> Descripción (opcional)</label>
                    <textarea class="form-control campo-descripcion" id="descripcion" name="descripcion"
                              rows="4" maxlength="5000" data-contador
                              placeholder="De qué trata, a quién está dirigido, qué temas cubre…"
                              aria-describedby="descripcion-help descripcion-contador">{{ old('descripcion') }}</textarea>
                    <div class="d-flex justify-content-between gap-2 mt-1">
                        <small id="descripcion-help" class="form-text text-muted">Se muestra en la página del libro.</small>
                        <small id="descripcion-contador" class="form-text text-muted text-nowrap" aria-live="polite">0 / 5000</small>
                    </div>
                    @include('_campoError', ['campo' => 'descripcion'])
                </div>

                <h5 class="mb-3 mt-3">
                    <i class="fas fa-globe-americas"></i> Ubicación
                </h5>
                <hr class="mb-4">

                <div class="form-group mt-3 mb-3">
                    <label for="pais_origen"><i class="fas fa-flag"></i> País de origen</label>
                    <select class="form-control select2" name="pais_origen" id="pais_origen" data-placeholder="Seleccione un país" required>
                        <option value=""></option>
                        @foreach ($paises as $pais)
                            <option value="{{ $pais }}" @selected(old('pais_origen') == $pais)>{{ $pais }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'pais_origen'])
                </div>

                <div class="form-group mt-3 mb-3">
                    <label for="pais_impresion"><i class="fas fa-print"></i> País donde se imprimió</label>
                    <select class="form-control select2" name="pais_impresion" id="pais_impresion" data-placeholder="Seleccione un país" required>
                        <option value=""></option>
                        @foreach ($paises as $pais)
                            <option value="{{ $pais }}" @selected(old('pais_impresion') == $pais)>{{ $pais }}</option>
                        @endforeach
                    </select>
                    @include('_campoError', ['campo' => 'pais_impresion'])
                </div>
            </div>
            <div class="col-12 col-lg-6">
                <h5 class="mb-3">
                    <i class="fas fa-info-circle"></i> Detalles de Edición
                </h5>
                <hr class="mb-4">

                <div class="form-group mt-3 mb-3">
                    <label for="edicion"><i class="fas fa-layer-group"></i> Edición</label>
                    <input type="number" class="form-control" id="edicion" name="edicion" min="1" value="{{ old('edicion') }}" required>
                    <small id="edicion-help" class="form-text text-muted">Debe ser un número entero. El valor mínimo es el 1</small>
                    @include('_campoError', ['campo' => 'edicion'])
                </div>

                <div class="form-group mt-3 mb-3">
                    <label for="anio_publicacion"><i class="fas fa-calendar-alt"></i> Año de publicación</label>
                    <input type="number" class="form-control" id="anio_publicacion" name="anio_publicacion" min="1000" max="{{ date('Y') }}" value="{{ old('anio_publicacion') }}" required>
                    <small id="anio_publicacion-help" class="form-text text-muted">El valor debe estar entre el año 1000 y {{ date('Y') }}.</small>
                    @include('_campoError', ['campo' => 'anio_publicacion'])
                </div>

                <h5 class="mb-3">
                    <i class="fas fa-boxes"></i> Inventario
                </h5>
                <hr class="mb-4">

                <div class="form-group mt-3 mb-3">
                    <label for="stock"><i class="fas fa-cubes"></i> Stock disponible</label>
                    <input type="number" class="form-control" id="stock" name="stock" min="0" value="{{ old('stock') }}" required>
                    <small id="stock-help" class="form-text text-muted">Debe ser un número entero. El valor mínimo es 0.</small>
                    @include('_campoError', ['campo' => 'stock'])
                </div>

                <div class="form-group mt-3 mb-3">
                    <label for="precio"><i class="fas fa-dollar-sign"></i> Precio</label>
                    <input type="number" class="form-control" id="precio" name="precio" min="0" step="0.01" value="{{ old('precio') }}" required>
                    <small id="precio-help" class="form-text text-muted">Ingrese el precio en pesos, sin puntos de miles. Puede tener hasta dos decimales, por ejemplo: 70000 o 70000,50.</small>
                    <small id="precio-vista" class="form-text d-block fw-bold text-success" aria-live="polite"></small>
                    @include('_campoError', ['campo' => 'precio'])
                </div>

                <h5 class="mb-3">
                    <i class="fas fa-image"></i> Imágenes
                </h5>
                <hr class="mb-4">

                <div class="form-group mt-3 mb-3">
                    <label for="imagen_original">Imagen principal</label>
                    <img class="preview-nueva img-thumbnail mb-2" style="display:none; max-height:120px;" alt="Vista previa">
                    <input type="file" class="form-control" id="imagen_original" name="imagen_original"
                           accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" required>
                    <small id="imagen_original-help" class="form-text text-muted">Formatos permitidos: JPG, PNG o WEBP. Máximo 5 MB.</small>
                    @include('_campoError', ['campo' => 'imagen_original'])
                </div>

                 <div class="form-group mt-3 mb-3">
                    <label for="imagen_referencia_2">Imagen de referencia 2 (opcional)</label>
                    <img class="preview-nueva img-thumbnail mb-2" style="display:none; max-height:120px;" alt="Vista previa">
                    <input type="file" class="form-control" id="imagen_referencia_2" name="imagen_referencia_2"
                           accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp">
                <small id="imagen_referencia_2-help" class="form-text text-muted">Formatos permitidos: JPG, PNG o WEBP. Máximo 5 MB.</small>
                    @include('_campoError', ['campo' => 'imagen_referencia_2'])
                </div>

                <div class="form-group mt-3 mb-3">
                    <label for="imagen_referencia_3">Imagen de referencia 3 (opcional)</label>
                    <img class="preview-nueva img-thumbnail mb-2" style="display:none; max-height:120px;" alt="Vista previa">
                    <input type="file" class="form-control" id="imagen_referencia_3" name="imagen_referencia_3"
                           accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp">
                    <small id="imagen_referencia_3-help" class="form-text text-muted">Formatos permitidos: JPG, PNG o WEBP. Máximo 5 MB.</small>
                    @include('_campoError', ['campo' => 'imagen_referencia_3'])
                </div>
            </div>
        </div>
    </div>

</form>