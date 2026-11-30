<?php

namespace App\Notifications;

use App\Enums\EstadoFactura;
use App\Models\Factura;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;
use Illuminate\Notifications\Messages\MailMessage;

class PedidoCambioEstado extends Notification
{
    public function __construct(
        public Factura $factura,
        public EstadoFactura $estado,
    ) {}

    public static function textos(EstadoFactura $estado): ?array{
        return match ($estado) {
            EstadoFactura::Aceptada          => ['Pago aprobado', 'Recibimos el pago de su pedido.', 'pago'],
            EstadoFactura::Rechazada         => ['Pago rechazado', 'No se pudo aprobar el pago de su pedido.', 'rechazo'],
            EstadoFactura::EnPreparacion     => ['Pedido en preparación', 'Estamos preparando su pedido.', 'preparacion'],
            EstadoFactura::EnDistribucion    => ['Su pedido está en camino', 'Su pedido está en camino hacia su domicilio.', 'camino'],
            EstadoFactura::RecibidoDomicilio => ['Pedido entregado', 'Su pedido ha sido entregado. ¡Que lo disfrute!', 'entregado'],
            default                          => null,
        };
    }

    public function via(object $notifiable): array
    {
        return ['database', WebPushChannel::class, 'mail'];
    }

    private function contenido(): array
    {
        [$titulo, $mensaje, $icono] = self::textos($this->estado);

        return [
            'tipo'      => 'pedido',
            'titulo'    => $titulo,
            'mensaje'   => str_replace(':id', $this->factura->id, $mensaje),
            'icono'     => $icono,
            'url'       => '/mis-pedidos?pedido=' . $this->factura->id,
            'pedido_id' => $this->factura->id,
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
            ->tag('pedido-' . $this->factura->id)   
            ->data(['url' => $datos['url']])
            ->options(['TTL' => 60 * 60 * 24]);     
    }


    public function toMail(object $notifiable): MailMessage{
        $datos = $this->contenido();
        $factura = $this->factura->loadMissing('detalles.datosLibro');

        $url = rtrim(config('app.frontend_url'), '/') . $datos['url'];  

        $mail = (new MailMessage)
            ->subject($datos['titulo'] . ' · ByteBooks')
            ->greeting('Hola, ' . $notifiable->name . ':')
            ->line($datos['mensaje'])
            ->line('**Pedido del ' . $factura->created_at->format('d/m/Y') . '**');

        foreach ($factura->detalles as $detalle) {
            $mail->line('• ' . $detalle->cantidad . ' × ' . ($detalle->datosLibro?->nombre ?? 'Libro'));
        }

        return $mail
            ->line('**Total: $' . number_format($factura->precioTotal, 2, ',', '.') . '**')
            ->action('Ver el detalle y el seguimiento', $url)
            ->line('Gracias por comprar en ByteBooks.')
            ->salutation('Saludos, el equipo de ByteBooks');
    }
}