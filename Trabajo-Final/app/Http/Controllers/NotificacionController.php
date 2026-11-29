<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class NotificacionController extends Controller
{
       
    public function index(Request $request){
        $user = $request->user();
        $porPagina = min(max((int) $request->query('por_pagina', 20), 1), 50);

        $pagina = ($request->query('solo') === 'no-leidas'
                ? $user->unreadNotifications()
                : $user->notifications())
            ->orderByDesc('id')  
            ->cursorPaginate($porPagina);

        return response()->json([
            'no_leidas'      => $user->unreadNotifications()->count(),
            'siguiente'      => $pagina->nextCursor()?->encode(),
            'notificaciones' => collect($pagina->items())->map(fn ($n) => array_merge($n->data, [
                'id'    => $n->id,
                'leida' => $n->read_at !== null,
                'fecha' => $n->created_at->toIso8601String(),
            ])),
        ]);
    }

    public function marcarLeida(Request $request, string $id)
    {
        $request->user()->notifications()->whereKey($id)->firstOrFail()->markAsRead();

        return response()->json(['ok' => true]);
    }

    public function marcarTodas(Request $request)
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        return response()->json(['ok' => true]);
    }

    public function suscribir(Request $request)
    {
        $datos = $request->validate([
            'endpoint'        => ['required', 'url', 'max:1024'],
            'keys.p256dh'     => ['required', 'string'],
            'keys.auth'       => ['required', 'string'],
            'contentEncoding' => ['nullable', 'in:aesgcm,aes128gcm'],
        ]);

        $request->user()->updatePushSubscription(
            $datos['endpoint'],
            $datos['keys']['p256dh'],
            $datos['keys']['auth'],
            $datos['contentEncoding'] ?? 'aes128gcm',
        );

        return response()->json(['ok' => true]);
    }

    public function desuscribir(Request $request)
    {
        $datos = $request->validate([
            'endpoint' => ['required', 'url', 'max:1024'],
        ]);

        $request->user()->deletePushSubscription($datos['endpoint']);

        return response()->json(['ok' => true]);
    }
}