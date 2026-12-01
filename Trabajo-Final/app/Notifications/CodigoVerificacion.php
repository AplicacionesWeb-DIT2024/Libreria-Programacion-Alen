<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class CodigoVerificacion extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(public string $codigo)
    {
        //
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $codigo = substr($this->codigo, 0, 3) . ' ' . substr($this->codigo, 3);

        return (new MailMessage)
            ->subject("Su código de verificación: {$codigo}")
            ->greeting('Hola, ' . $notifiable->name . ':')
            ->line('Use este código para verificar su email en ByteBooks:')
            ->line("# {$codigo}")
            ->line('El código vence en 15 minutos.')
            ->line('Si usted no creó una cuenta en ByteBooks, puede ignorar este mensaje.')
            ->salutation('Saludos, el equipo de ByteBooks');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            //
        ];
    }
}
