<?php

namespace App\Notifications;

use App\Models\Libro;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

class LibroNuevo extends Notification
{
    public function __construct(public Libro $libro) {}

    public function via(object $notifiable): array
    {
        return [WebPushChannel::class];
    }

    public function toWebPush(object $notifiable, $notification): WebPushMessage
    {
        $autores = implode(', ', $this->libro->getAutores());

        return (new WebPushMessage)
            ->title('Nuevo en la tienda')
            ->body("Llegó \"{$this->libro->nombre}\"" . ($autores ? ", de {$autores}." : '.'))
            ->icon('/logo-192.png')
            ->image($this->libro->imagen_original)
            ->tag('nuevo-' . $this->libro->id)
            ->data(['url' => '/libro/' . $this->libro->id])
            ->options(['TTL' => 60 * 60 * 48]);
    }
}