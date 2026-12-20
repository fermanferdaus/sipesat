<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\BaseController;
use App\Services\Payment\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MidtransWebhookController extends BaseController
{
    public function __construct(
        private readonly MidtransService $midtransService,
    ) {}

    public function handle(Request $request): JsonResponse
    {
        $payment = $this->midtransService->handleWebhook($request->all());

        return $this->success([
            'id' => $payment->id,
            'external_id' => $payment->external_id,
            'status' => $payment->status,
        ], 'Webhook Midtrans diproses.');
    }
}
