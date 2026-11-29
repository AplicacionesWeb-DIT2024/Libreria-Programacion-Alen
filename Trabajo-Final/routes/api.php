<?php

use App\Http\Controllers\FacturaController;
use App\Http\Controllers\LibroController;
use App\Http\Controllers\UsuarioController;
use App\Http\Controllers\CarritoController;
use App\Http\Controllers\AuthApiController;
use App\Http\Controllers\ListaDeseadosController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Artisan;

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
});


Route::post('loginApi', [AuthApiController::class, 'loguearApi'])
    ->middleware('throttle:5,1');

Route::post('/registro', [AuthApiController::class, 'registrarApi'])->middleware('throttle:5,1');


Route::get('libros', [LibroController::class, 'index_api']);

Route::get('libros/{id}', [LibroController::class, 'show_api']);


Route::get('/usuarios/{id}', [UsuarioController::class, 'show_api']);

Route::post('/agregarUsuario', [UsuarioController::class, 'store_api']);


Route::get('{cliente}/facturas', [UsuarioController::class, 'show_api_factura_cliente']);


Route::post('cron/cancelar-pedidos', function (Request $request) {
    $secret = config('services.cron.secret');

    if (! $secret || ! hash_equals("Bearer {$secret}", (string) $request->header('Authorization'))) {
        abort(401);
    }

    Artisan::call('app:cancelar-pedidos-vencidos');

    return response()->json(['salida' => trim(Artisan::output())]);
});


Route::post('webhooks/mercadopago', [FacturaController::class, 'webhookMercadoPago'])
    ->name('mercadopago.webhook');

