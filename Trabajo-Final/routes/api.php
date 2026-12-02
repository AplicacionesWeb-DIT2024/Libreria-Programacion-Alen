<?php

use App\Http\Controllers\FacturaController;
use App\Http\Controllers\LibroController;
use App\Http\Controllers\UsuarioController;
use App\Http\Controllers\CarritoController;
use App\Http\Controllers\AuthApiController;
use App\Http\Controllers\ListaDeseadosController;
use App\Http\Controllers\VerificacionEmailController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Artisan;
use App\Http\Controllers\NotificacionController;
use App\Http\Controllers\PasswordOlvidadaController;
use App\Http\Controllers\UbicacionController;


Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');


Route::middleware('auth:sanctum')->group(function () {
    Route::post('crearPedido', [FacturaController::class, 'store']);
    Route::post('cancelarPedido/{factura}', [FacturaController::class, 'cancelarPedido']);
    Route::post('logoutApi', [AuthApiController::class, 'desloguearApi']);
    Route::get('carrito', [CarritoController::class, 'index']);
    Route::put('carrito/actualizarLibro/{libro}', [CarritoController::class, 'actualizar']);
    Route::delete('carrito/quitarLibro/{libro}', [CarritoController::class, 'quitar']);
    Route::delete('carrito/vaciarCarrito', [CarritoController::class, 'vaciar']);
    Route::post('carrito/fusionar', [CarritoController::class, 'fusionar']);
    Route::get('listaDeseados', [ListaDeseadosController::class, 'index']);
    Route::post('listaDeseados/agregarLibro/{libro}', [ListaDeseadosController::class, 'agregar']);
    Route::delete('listaDeseados/quitarLibro/{libro}', [ListaDeseadosController::class, 'quitar']);
    Route::get('listaPedidos', [FacturaController::class, 'index_api']);
    Route::post('perfil/editar', [AuthApiController::class, 'editarApi']);
    Route::put('perfil/password', [AuthApiController::class, 'cambiarPasswordApi'])->middleware('throttle:5,1');
    Route::get('perfil', [AuthApiController::class, 'perfilApi']);
    Route::get('notificaciones', [NotificacionController::class, 'index']);
    Route::patch('notificaciones/leidas', [NotificacionController::class, 'marcarTodas']);
    Route::patch('notificaciones/{id}/leida', [NotificacionController::class, 'marcarLeida']);
    Route::post('notificaciones/suscripcion', [NotificacionController::class, 'suscribir']);
    Route::delete('notificaciones/desuscripcion', [NotificacionController::class, 'desuscribir']);
    Route::post('verificacion/enviar', [VerificacionEmailController::class, 'enviar'])->middleware('throttle:5,1');
    Route::post('verificacion/verificar', [VerificacionEmailController::class, 'verificar'])->middleware('throttle:10,1');
});

Route::get('provincias', [UbicacionController::class, 'provincias']);
Route::get('provincias/{provincia}/localidades', [UbicacionController::class, 'localidades']);
Route::post('password/olvidar', [PasswordOlvidadaController::class, 'enviar'])->middleware('throttle:5,1');
Route::post('password/restablecer', [PasswordOlvidadaController::class, 'restablecer'])->middleware('throttle:10,1');

Route::post('loginApi', [AuthApiController::class, 'loguearApi'])
    ->middleware('throttle:5,1');

Route::post('/registro', [AuthApiController::class, 'registrarApi'])->middleware('throttle:5,1');


Route::get('libros', [LibroController::class, 'index_api']);

Route::get('libros/{libro}', [LibroController::class, 'show_api'])->whereNumber('libro');


Route::post('/agregarUsuario', [UsuarioController::class, 'store_api']);


Route::get('{cliente}/facturas', [UsuarioController::class, 'show_api_factura_cliente']);

$verificarCron = function (Request $request): void {
    $secret = config('services.cron.secret');

    if (! $secret || ! hash_equals("Bearer {$secret}", (string) $request->header('Authorization'))) {
        abort(401);
    }
};

Route::post('cron/cancelar-pedidos', function (Request $request) use ($verificarCron) {
    $verificarCron($request);

    Artisan::call('app:cancelar-pedidos-vencidos');

    return response()->json(['salida' => trim(Artisan::output())]);
});



Route::post('cron/limpiar-notificaciones', function (Request $request) use ($verificarCron) {
    $verificarCron($request);

    Artisan::call('notificaciones:limpiar');

    return response()->json(['salida' => trim(Artisan::output())]);
});


Route::post('/cron/cola', function (Request $request) use ($verificarCron) {
      $verificarCron($request);

    Artisan::call('queue:work', [
        '--stop-when-empty' => true, 
        '--max-time'        => 50,    
        '--tries'           => 3,     
    ]);

    return response()->noContent();
});


Route::post('webhooks/mercadopago', [FacturaController::class, 'webhookMercadoPago'])
    ->name('mercadopago.webhook');

