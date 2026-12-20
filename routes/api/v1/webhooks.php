<?php

use App\Http\Controllers\Api\V1\MidtransWebhookController;
use Illuminate\Support\Facades\Route;

Route::post('/webhooks/midtrans', [MidtransWebhookController::class, 'handle'])
    ->name('api.v1.webhooks.midtrans');
