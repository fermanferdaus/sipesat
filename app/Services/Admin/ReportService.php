<?php

namespace App\Services\Admin;

use App\Models\Application;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class ReportService
{
    public function getStatistics(?Carbon $from = null, ?Carbon $to = null, ?int $serviceId = null): array
    {
        $query = Application::query();

        if ($from) {
            $query->where('created_at', '>=', $from);
        }
        if ($to) {
            $query->where('created_at', '<=', $to);
        }
        if ($serviceId) {
            $query->where('service_id', $serviceId);
        }

        $byStatus = (clone $query)->select('status', DB::raw('count(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();

        $byService = (clone $query)
            ->join('services', 'applications.service_id', '=', 'services.id')
            ->select('services.name', DB::raw('count(*) as total'))
            ->groupBy('services.name')
            ->pluck('total', 'name')
            ->toArray();

        return [
            'total' => array_sum($byStatus),
            'by_status' => $byStatus,
            'by_service' => $byService,
            'pending' => $byStatus[Application::STATUS_PENDING] ?? 0,
            'needs_correction' => $byStatus[Application::STATUS_NEEDS_CORRECTION] ?? 0,
            'processing' => $byStatus[Application::STATUS_PROCESSING] ?? 0,
            'ready_for_pickup' => $byStatus[Application::STATUS_READY] ?? 0,
            'picked_up' => $byStatus[Application::STATUS_PICKED_UP] ?? 0,
            'rejected' => $byStatus[Application::STATUS_REJECTED] ?? 0,
        ];
    }
}
