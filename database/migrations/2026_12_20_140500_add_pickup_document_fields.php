<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('applications', function (Blueprint $table): void {
            $table->string('ready_document_path')->nullable()->after('form_data');
        });

        Schema::table('pickup_records', function (Blueprint $table): void {
            $table->string('handover_proof_path')->nullable()->after('verification_note');
        });
    }

    public function down(): void
    {
        Schema::table('applications', function (Blueprint $table): void {
            $table->dropColumn('ready_document_path');
        });

        Schema::table('pickup_records', function (Blueprint $table): void {
            $table->dropColumn('handover_proof_path');
        });
    }
};
