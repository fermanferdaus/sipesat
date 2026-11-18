<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('name');
            $table->timestamps();
        });

        DB::table('roles')->insert([
            ['code' => 'masyarakat', 'name' => 'Masyarakat', 'created_at' => now(), 'updated_at' => now()],
            ['code' => 'petugas', 'name' => 'Petugas', 'created_at' => now(), 'updated_at' => now()],
            ['code' => 'admin', 'name' => 'Admin', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('roles');
    }
};
