<?php

use App\Http\Controllers\Api\V1\XenditWebhookController;
use Illuminate\Support\Facades\Route;

Route::post('/webhooks/xendit/invoice', [XenditWebhookController::class, 'invoice'])
    ->name('api.v1.webhooks.xendit.invoice');

Route::post('/webhooks/xendit/payment', [XenditWebhookController::class, 'invoice'])
    ->name('api.v1.webhooks.xendit.payment');
