<?php

use App\Http\Controllers\AutorController;
use App\Http\Controllers\CategoriaController;
use App\Http\Controllers\EditorialController;
use App\Http\Controllers\LibroController;
use App\Http\Controllers\LoginController;
use App\Http\Controllers\SubcategoriaController;
use App\Http\Controllers\UsuarioController;
use App\Http\Controllers\ClienteController;
use App\Http\Controllers\EstadisticasController;
use App\Http\Controllers\FacturaController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect()->route('login');
});

//Login

Route::controller(LoginController::class) -> group(function() {

    Route::post('admin/login', 'loguear');
    Route::get('admin/login', 'show') -> name('login');
    Route::post('admin/logout', 'desloguear')->name('logout');
});


Route::middleware(['auth', 'role:admin,superadmin'])->group(function () {

    Route::get('admin/home', function() {
        return view('home');
    }) -> name('home');

    //Categorias

    Route::controller(CategoriaController::class) -> group(function() {
        
        Route::get('admin/categorias', 'index') -> name('categorias.index');

        Route::get('admin/categorias/create','create') -> name('categorias.create');
        
        Route::post('admin/categorias/store', 'store') -> name('categorias.store');
        
        Route::get('admin/categorias/{categoria}/edit', 'edit') -> name('categorias.edit');
        
        Route::put('admin/categorias/{categoria}','update') -> name('categorias.update');
        
        Route::delete('admin/categorias/{categoria}','delete') -> name('categorias.delete');

        Route::patch('admin/categorias/{categoria}', 'activar')->name('categorias.activar');

    });



    //Subcategorias

    Route::controller(SubcategoriaController::class) -> group(function() {

        Route::get('admin/subcategorias','index') -> name('subcategorias.index');
        
        Route::get('admin/subcategorias/create', 'create') -> name('subcategorias.create');

        Route::post('admin/subcategorias/store','store') -> name('subcategorias.store');

        Route::get('admin/subcategorias/{subcategoria}/edit','edit') -> name('subcategorias.edit');

        Route::put('admin/subcategorias/{subcategoria}', 'update') -> name('subcategorias.update');

        Route::delete('admin/subcategorias/{subcategoria}', 'delete') -> name('subcategorias.delete');

        Route::patch('admin/subcategorias/{subcategoria}', 'activar')->name('subcategorias.activar');

    });

    Route::controller(EstadisticasController::class) -> group(function() {
        Route::get('admin/estadisticas', 'index')->name('estadisticas.index');
        Route::get('admin/estadisticas/resumen', 'resumen')->name('estadisticas.resumen');
        Route::get('admin/estadisticas/ventas', 'ventas')->name('estadisticas.ventas');
        Route::get('admin/estadisticas/top-libros', 'topLibros')->name('estadisticas.topLibros');
        Route::get('admin/estadisticas/categorias', 'categorias')->name('estadisticas.categorias');
    });

    


    //Autores

    Route::controller(AutorController::class) -> group(function() {

        Route::get('admin/autores',  'index') -> name('autores.index');

        Route::get('admin/autores/create',  'create') -> name('autores.create');

        Route::post('admin/autores/store',  'store') -> name('autores.store');

        Route::get('admin/autores/{autor}/edit',  'edit') -> name('autores.edit');

        Route::put('admin/autores/{autor}',  'update') -> name('autores.update');

        Route::delete('admin/autores/{autor}', 'delete') -> name('autores.delete');
        
        Route::patch('admin/autores/{autor}', 'activar')->name('autores.activar');


    });



    //Editoriales
    Route::controller(EditorialController::class)-> group(function() {

        Route::get('admin/editoriales',  'index') -> name('editoriales.index');

        Route::get('admin/editoriales/create', 'create') -> name('editoriales.create');
        
        Route::post('admin/editoriales/store', 'store') -> name('editoriales.store');
            
        Route::put('admin/editoriales/{editorial}', 'update') -> name('editoriales.update');
        
        Route::delete('admin/editoriales/{editorial}',  'delete') -> name('editoriales.delete');

        Route::patch('admin/editoriales/{editorial}', 'activar')->name('editoriales.activar');
    });

    //Libros

    Route::controller(LibroController::class)-> group(function() {

        Route::get('admin/libros', 'index') -> name('libros.index');

        Route::get('admin/libros/create', 'create') -> name('libros.create');
        
        Route::post('admin/libros/store','store') -> name('libros.store');
        
        Route::get('admin/libros/{libro}/edit', 'edit') -> name('libros.edit');
        
        Route::put('admin/libros/{libro}', 'update') -> name('libros.update');
        
        Route::delete('admin/libros/{libro}', 'delete') -> name('libros.delete');

        Route::patch('admin/libros/{libro}', 'activar')->name('libros.activar');

    });

    Route::controller(ClienteController::class)->group(function () {
        Route::get('admin/clientes', 'index')->name('clientes.index');
    });

    Route::controller(UsuarioController::class)->group(function () {
        Route::get('admin/perfil', 'edit')->name('usuario.perfil');
        Route::put('admin/perfil', 'update')->name('usuario.perfil.update');
        Route::get('admin/administradores', 'indexAdmins')->name('administradores.index');
        Route::patch('admin/usuarios/{usuario}/desactivar', 'delete')->name('usuarios.desactivar');
        Route::patch('admin/usuarios/{usuario}/activar', 'activar')->name('usuarios.activar');

    });


   

    Route::get('admin/clientes/{usuario}/pedidos', [FacturaController::class, 'listarPorCliente'])->name('clientes.pedidos');

    Route::get('admin/clientes/{usuario}/pedidos/{factura}', [FacturaController::class, 'show'])->name('pedidos.show')->scopeBindings();

    Route::get('admin/pedidos', [FacturaController::class, 'index'])->name('pedidos.index');

    Route::get('admin/pedidos/{factura}', [FacturaController::class, 'showPedidos'])->name('pedidos.detalle');

    Route::patch('admin/pedidos/{factura}/avanzar', [FacturaController::class, 'avanzarEstado'])->name('pedidos.avanzar');

});



//Superadmins
Route::middleware(['auth', 'role:superadmin'])->controller(UsuarioController::class)->group(function () {
    Route::get('admin/usuarios/create', 'create')->name('usuarios.create');
    Route::post('admin/usuarios', 'store')->name('usuarios.store');
    Route::patch('admin/usuarios/{usuario}/transferir-superadmin', 'transferirSuperAdmin')->name('usuarios.transferir');
});




//Primera forma
//Route::get('libros', [LibroController::class, 'index']);


Route::middleware([
    'auth:sanctum',
    config('jetstream.auth_session'),
    'verified',
])->group(function () {
    Route::get('/dashboard', function () {
        return view('dashboard');
    })->name('dashboard');
});


