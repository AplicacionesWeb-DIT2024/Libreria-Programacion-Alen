<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('localidades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('provincia_id')->constrained('provincias')->restrictOnDelete();
            $table->string('georef_id', 20)->unique();
            $table->string('nombre', 150);
            $table->string('departamento', 150)->nullable(); 
            $table->char('codigo_postal', 4)->nullable();    
            $table->timestamps();

            $table->index(['provincia_id', 'nombre']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('localidades');
    }
};
