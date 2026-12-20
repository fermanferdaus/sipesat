<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\BaseController;
use App\Services\Payment\XenditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class XenditWebhookController extends BaseController
{
    public function __construct(
        private readonly XenditService $xenditService,
    ) {}

    public function invoice(Request $request): JsonResponse
    {
        $payment = $this->xenditService->handleWebhook(
            $request->all(),
            $request->header('x-callback-token'),
        );

        return $this->success([
            'external_id' => $payment->external_id,
            'status' => $payment->status,
        ], 'Webhook Xendit berhasil diproses.');
    }
}
