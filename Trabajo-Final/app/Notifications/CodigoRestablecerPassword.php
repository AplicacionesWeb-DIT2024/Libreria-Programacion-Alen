<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class CodigoRestablecerPassword extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(private string $codigo, private int $minutos)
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
                    ->subject('Restablecer su contraseña de ByteBooks')
                    ->greeting('Hola, ' . $notifiable->name . ':')
                    ->line('Recibimos un pedido para restablecer la contraseña de su cuenta. Use este código:')
                    ->line("# {$codigo}")
                    ->line("El código vence en {$this->minutos} minutos.")
                    ->line('Si usted no realizó el pedido, ignore este mensaje: su contraseña no será modificada.')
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
