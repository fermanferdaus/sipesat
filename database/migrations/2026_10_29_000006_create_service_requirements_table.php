<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_requirements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('service_id')->constrained()->cascadeOnDelete();
            $table->string('label');
            $table->text('description')->nullable();
            $table->string('requirement_type');
            $table->boolean('is_required')->default(true);
            $table->boolean('is_online_upload')->default(false);
            $table->boolean('is_physical_document')->default(false);
            $table->string('allowed_file_types')->nullable();
            $table->integer('max_file_size_kb')->nullable();
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_requirements');
    }
};
