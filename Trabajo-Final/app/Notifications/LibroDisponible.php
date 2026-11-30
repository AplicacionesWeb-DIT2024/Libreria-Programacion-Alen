<?php

namespace App\Notifications;

use App\Models\Libro;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

class LibroDisponible extends Notification
{
     public function __construct(
        public Libro $libro,
        public string $motivo = 'stock',  
    ) {}

    public function via(object $notifiable): array
    {
        return ['database', WebPushChannel::class];
    }

    private function contenido(): array
    {
        $nombre = $this->libro->nombre;

        [$titulo, $mensaje] = $this->motivo === 'activo'
            ? ['¡Ya está disponible!', "\"{$nombre}\", de su lista de deseados, volvió a estar a la venta."]
            : ['¡Volvió a haber stock!', "\"{$nombre}\", de su lista de deseados, ya está disponible."];

        return [
            'tipo'     => 'deseado',
            'titulo'   => $titulo,
            'mensaje'  => $mensaje,
            'icono'    => 'deseado',
            'url'      => '/libro/' . $this->libro->id,
            'libro_id' => $this->libro->id,
        ];
    }

    public function toArray(object $notifiable): array
    {
        return $this->contenido();
    }

    public function toWebPush(object $notifiable, $notification): WebPushMessage
    {
        $datos = $this->contenido();

        return (new WebPushMessage)
            ->title($datos['titulo'])
            ->body($datos['mensaje'])
            ->icon('/logo-192.png')
            ->image($this->libro->imagen_original)  
            ->tag('libro-' . $this->libro->id)
            ->data(['url' => $datos['url']])
            ->options(['TTL' => 60 * 60 * 24]);
    }
}