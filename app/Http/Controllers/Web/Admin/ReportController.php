<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Services\Admin\ReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function __construct(
        private readonly ReportService $reportService,
    ) {}

    public function index(Request $request): Response
    {
        $fromInput = $request->query('from') ?? $request->query('dateFrom');
        $toInput = $request->query('to') ?? $request->query('dateTo');
        $serviceInput = $request->query('service_id') ?? $request->query('service');
        $status = $request->query('status');

        $from = $this->parseDate($fromInput);
        $to = $this->parseDate($toInput);
        $serviceId = $serviceInput && $serviceInput !== 'all' ? (int) $serviceInput : null;

        $stats = $this->reportService->getStatistics($from, $to, $serviceId, $status);
        $applications = $this->reportService->getReportApplications($from, $to, $serviceId, $status);

        return Inertia::render('admin/reports/index', [
            'report' => [
                'total' => $stats['total'],
                'byStatus' => $stats['by_status'],
                'byService' => collect($stats['by_service'])
                    ->map(fn ($count, $service) => ['service' => $service, 'count' => $count])
                    ->values()
                    ->toArray(),
            ],
            'applications' => $applications,
            'services' => Service::select('id', 'code', 'name')->get(),
            'filters' => [
                'dateFrom' => $fromInput,
                'dateTo' => $toInput,
                'status' => $status,
                'service' => $serviceInput,
            ],
        ]);
    }

    private function parseDate(mixed $input): ?Carbon
    {
        if (! is_string($input) || trim($input) === '') {
            return null;
        }

        try {
            return Carbon::parse($input);
        } catch (\Throwable) {
            return null;
        }
    }
}
