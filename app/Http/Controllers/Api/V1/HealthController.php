<?php

namespace App\Http\Controllers\Api\V1;

use App\Config\AppConfig;
use App\Http\Controllers\Api\BaseController;
use Illuminate\Http\JsonResponse;

class HealthController extends BaseController
{
    public function index(): JsonResponse
    {
        return $this->success([
            'service' => AppConfig::getAppName(),
            'status' => 'healthy',
            'environment' => AppConfig::getAppEnv(),
            'timestamp' => now()->toIso8601String(),
        ], 'API v1 is healthy');
    }
}
