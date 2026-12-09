<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pickup_records', function (Blueprint $table) {
            $table->dropForeign(['handed_over_by']);
            $table->foreignId('handed_over_by')->nullable()->change();
            $table->foreign('handed_over_by')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('pickup_records', function (Blueprint $table) {
            $table->dropForeign(['handed_over_by']);
            $table->foreignId('handed_over_by')->nullable(false)->change();
            $table->foreign('handed_over_by')->references('id')->on('users');
        });
    }
};
