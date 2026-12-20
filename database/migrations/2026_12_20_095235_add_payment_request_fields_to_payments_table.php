<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->string('payment_request_id')->nullable()->index()->after('xendit_invoice_id');
            $table->text('invoice_url')->nullable()->change();
            $table->text('payment_code')->nullable()->after('invoice_url');
            $table->string('action_type')->nullable()->after('payment_code');
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropIndex(['payment_request_id']);
            $table->dropColumn(['payment_request_id', 'payment_code', 'action_type']);
        });
    }
};
