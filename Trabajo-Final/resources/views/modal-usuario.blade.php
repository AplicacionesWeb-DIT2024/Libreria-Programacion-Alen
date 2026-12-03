
<div class="modal fade" id="modal{{ $id }}" tabindex="-1" role="dialog" aria-labelledby="modalTitle{{ $id }}" aria-hidden="true">
    <div class="modal-dialog" role="document">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="modalTitle{{ $id }}"> Información</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
        </div>
        <div class="modal-body">
                  @if ($esCliente)
                  @php
                      $foto = $foto ?? null;
                      $fotoChica = $foto && str_contains($foto, '/upload/') ? str_replace('/upload/', '/upload/c_fill,g_face,w_160,h_160,f_auto,q_auto/', $foto): $foto;
                      $iniciales = mb_strtoupper(mb_substr($nombre, 0, 1) . mb_substr($apellido, 0, 1));
                  @endphp
                  <div class="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
                      @if ($fotoChica)
                          <img src="{{ $fotoChica }}" alt="Foto de perfil de {{ $nombre }} {{ $apellido }}"
                              class="rounded-circle border" width="80" height="80" style="object-fit: cover;" loading="lazy">
                      @else
                          <div class="rounded-circle bg-success-subtle text-success fw-bold d-flex align-items-center justify-content-center"
                              style="width: 80px; height: 80px; font-size: 1.5rem;" aria-hidden="true">
                              {{ $iniciales }}
                          </div>
                      @endif
                      <div>
                          <div class="fw-bold">{{ $nombre }} {{ $apellido }}</div>
                          <div class="text-muted small">{{ $foto ? 'Foto de perfil cargada' : 'Sin foto de perfil' }}</div>
                      </div>
                  </div>
                @endif

                <div class="mb-2"> <b> Nombre: </b> {{$nombre}} </div>
                <div class="mb-2"> <b> Apellido: </b> {{$apellido}} </div>
                <div class="mb-2"> <b> Usuario: </b> {{$usuario}} </div>
                <div class="mb-2"> <b> Email: </b> {{$email}} </div>
                @if ($esCliente)
                  <div class="mb-2"><b>Domicilio:</b> {{ $domicilio ?? '—' }}</div>
                  <div class="mb-2"><b>Teléfono:</b> {{ $telefono ?? '—' }}</div>
                  <div class="mb-2"><b>Fecha de nacimiento:</b> {{$fecha_nacimiento}} </div>
                @endif
                <div class="mb-2"> <b> Fecha de creacion: </b> {{$creado}} </div>
                <div class="mb-2"> <b> Fecha de ultima actualización: </b> {{$actualizado}} </div>
                <div class="mb-2"> <b> Usuario de creacion: </b> {{$usuario_creacion}} </div>
                <div class="mb-2"> <b> Usuario de modificación: </b> {{$usuario_actualizacion}} </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-danger" data-bs-dismiss="modal" > Cerrar </button>
        </div>
      </div>
    </div>
</div>