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
        $from = $request->query('from') ? Carbon::parse($request->query('from')) : null;
        $to = $request->query('to') ? Carbon::parse($request->query('to')) : null;
        $serviceId = $request->query('service_id') ? (int) $request->query('service_id') : null;

        return Inertia::render('admin/reports/index', [
            'stats' => $this->reportService->getStatistics($from, $to, $serviceId),
            'services' => Service::select('id', 'name')->get(),
            'filters' => [
                'from' => $request->query('from'),
                'to' => $request->query('to'),
                'service_id' => $request->query('service_id'),
            ],
        ]);
    }
}
