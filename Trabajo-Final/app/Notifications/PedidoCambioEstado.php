<?php

namespace App\Notifications;

use App\Enums\EstadoFactura;
use App\Models\Factura;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

class PedidoCambioEstado extends Notification
{
    public function __construct(
        public Factura $factura,
        public EstadoFactura $estado,
    ) {}

    public static function textos(EstadoFactura $estado): ?array
    {
        return match ($estado) {
            EstadoFactura::Aceptada          => ['Pago aprobado', 'Recibimos el pago de su pedido #:id.', 'pago'],
            EstadoFactura::Rechazada         => ['Pago rechazado', 'El pago del pedido #:id fue rechazado.', 'rechazo'],
            EstadoFactura::EnPreparacion     => ['Pedido en preparación', 'Estamos preparando su pedido #:id.', 'preparacion'],
            EstadoFactura::EnDistribucion    => ['Su pedido está en camino', 'El pedido #:id salió hacia su domicilio.', 'camino'],
            EstadoFactura::RecibidoDomicilio => ['Pedido entregado', 'El pedido #:id llegó a su domicilio.', 'entregado'],
            default                          => null,   
        };
    }

    public function via(object $notifiable): array
    {
        return ['database', WebPushChannel::class];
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
            ->icon('/logo.png')
            ->tag('pedido-' . $this->factura->id)   
            ->data(['url' => $datos['url']])
            ->options(['TTL' => 60 * 60 * 24]);     
    }
}