<?php

namespace App\Providers;

use Illuminate\Notifications\Events\NotificationFailed;
use Illuminate\Pagination\Paginator;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Paginator::useBootstrap();

        if (env('VERCEL') || $this->app->environment('production')) {
            URL::forceScheme('https');
        }

        Event::listen(NotificationFailed::class, function (NotificationFailed $evento) {
            Log::warning('Notificación fallida', [
                'canal'        => $evento->channel,
                'notificacion' => get_class($evento->notification),
                'usuario'      => $evento->notifiable->id ?? null,
                'datos'        => is_object($evento->data['report'] ?? null)
                    ? $evento->data['report']->getReason()
                    : $evento->data,
            ]);
        });
    }
}
