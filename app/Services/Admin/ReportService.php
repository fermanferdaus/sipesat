<?php

namespace App\Services\Admin;

use App\Models\Application;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class ReportService
{
    /**
     * @return array{
     *     total: int|float,
     *     by_status: array<string, int>,
     *     by_service: array<string, int>,
     *     awaiting_payment: int,
     *     pending: int,
     *     needs_correction: int,
     *     processing: int,
     *     ready_for_pickup: int,
     *     picked_up: int,
     *     rejected: int,
     *     paid_revenue: int,
     *     paid_transactions: int
     * }
     */
    public function getStatistics(
        ?Carbon $from = null,
        ?Carbon $to = null,
        ?int $serviceId = null,
        ?string $status = null,
    ): array {
        $query = Application::query();

        if ($from) {
            $query->where('applications.created_at', '>=', $from->copy()->startOfDay());
        }
        if ($to) {
            $query->where('applications.created_at', '<=', $to->copy()->endOfDay());
        }
        if ($serviceId) {
            $query->where('applications.service_id', $serviceId);
        }
        if ($status && $status !== 'all') {
            $query->where('applications.status', $status);
        }

        $byStatus = (clone $query)->select('applications.status', DB::raw('count(*) as total'))
            ->groupBy('applications.status')
            ->pluck('total', 'applications.status')
            ->toArray();

        $byService = (clone $query)
            ->join('services', 'applications.service_id', '=', 'services.id')
            ->select('services.name', DB::raw('count(*) as total'))
            ->groupBy('services.name')
            ->pluck('total', 'name')
            ->toArray();

        $paidRevenue = (int) Payment::where('status', Payment::STATUS_PAID)->sum('amount');
        $paidTransactions = Payment::where('status', Payment::STATUS_PAID)->count();

        return [
            'total' => array_sum($byStatus),
            'by_status' => $byStatus,
            'by_service' => $byService,
            'awaiting_payment' => $byStatus[Application::STATUS_AWAITING_PAYMENT] ?? 0,
            'pending' => $byStatus[Application::STATUS_PENDING] ?? 0,
            'needs_correction' => $byStatus[Application::STATUS_NEEDS_CORRECTION] ?? 0,
            'processing' => $byStatus[Application::STATUS_PROCESSING] ?? 0,
            'ready_for_pickup' => $byStatus[Application::STATUS_READY] ?? 0,
            'picked_up' => $byStatus[Application::STATUS_PICKED_UP] ?? 0,
            'rejected' => $byStatus[Application::STATUS_REJECTED] ?? 0,
            'paid_revenue' => $paidRevenue,
            'paid_transactions' => $paidTransactions,
        ];
    }

    public function getReportApplications(
        ?Carbon $from = null,
        ?Carbon $to = null,
        ?int $serviceId = null,
        ?string $status = null,
    ): Collection {
        $query = Application::with(['user:id,name', 'service:id,name'])
            ->orderByDesc('created_at');

        if ($from) {
            $query->where('created_at', '>=', $from->copy()->startOfDay());
        }
        if ($to) {
            $query->where('created_at', '<=', $to->copy()->endOfDay());
        }
        if ($serviceId) {
            $query->where('service_id', $serviceId);
        }
        if ($status && $status !== 'all') {
            $query->where('status', $status);
        }

        return $query->get()->map(fn (Application $app) => [
            'id' => $app->id,
            'registration_number' => $app->registration_number,
            'created_at' => $app->created_at?->toIso8601String(),
            'user' => [
                'name' => $app->user->name ?? '-',
            ],
            'service' => [
                'name' => $app->service->name,
            ],
            'status' => $app->status,
        ]);
    }

    /**
     * @return array{
     *     total: int|float,
     *     by_status: array<string, int>,
     *     by_service: array<string, int>,
     *     awaiting_payment: int,
     *     pending: int,
     *     needs_correction: int,
     *     processing: int,
     *     ready_for_pickup: int,
     *     picked_up: int,
     *     rejected: int,
     *     paid_revenue: int,
     *     paid_transactions: int
     * }
     */
    public function getDashboardStatistics(): array
    {
        $monthStart = now()->startOfMonth();
        $monthEnd = now()->endOfMonth();

        $monthlyBase = Application::where('status', '!=', Application::STATUS_DRAFT)
            ->whereBetween('created_at', [$monthStart, $monthEnd]);

        $monthlyByStatus = (clone $monthlyBase)
            ->select('status', DB::raw('count(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();

        $activeByStatus = Application::whereIn('status', [
            Application::STATUS_AWAITING_PAYMENT,
            Application::STATUS_PENDING,
            Application::STATUS_NEEDS_CORRECTION,
            Application::STATUS_VERIFIED,
            Application::STATUS_PROCESSING,
            Application::STATUS_READY,
        ])
            ->select('status', DB::raw('count(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();

        $byStatus = [
            Application::STATUS_AWAITING_PAYMENT => (int) ($activeByStatus[Application::STATUS_AWAITING_PAYMENT] ?? 0),
            Application::STATUS_PENDING => (int) ($activeByStatus[Application::STATUS_PENDING] ?? 0),
            Application::STATUS_NEEDS_CORRECTION => (int) ($activeByStatus[Application::STATUS_NEEDS_CORRECTION] ?? 0),
            Application::STATUS_VERIFIED => (int) ($activeByStatus[Application::STATUS_VERIFIED] ?? 0),
            Application::STATUS_PROCESSING => (int) ($activeByStatus[Application::STATUS_PROCESSING] ?? 0),
            Application::STATUS_READY => (int) ($activeByStatus[Application::STATUS_READY] ?? 0),
            Application::STATUS_PICKED_UP => (int) ($monthlyByStatus[Application::STATUS_PICKED_UP] ?? 0),
            Application::STATUS_REJECTED => (int) ($monthlyByStatus[Application::STATUS_REJECTED] ?? 0),
        ];

        $byService = (clone $monthlyBase)
            ->join('services', 'applications.service_id', '=', 'services.id')
            ->select('services.name', DB::raw('count(*) as total'))
            ->groupBy('services.name')
            ->pluck('total', 'name')
            ->toArray();

        $paidRevenue = (int) Payment::where('status', Payment::STATUS_PAID)
            ->whereBetween('created_at', [$monthStart, $monthEnd])
            ->sum('amount');
        $paidTransactions = Payment::where('status', Payment::STATUS_PAID)
            ->whereBetween('created_at', [$monthStart, $monthEnd])
            ->count();

        return [
            'total' => array_sum($monthlyByStatus),
            'by_status' => $byStatus,
            'by_service' => $byService,
            'awaiting_payment' => $byStatus[Application::STATUS_AWAITING_PAYMENT],
            'pending' => $byStatus[Application::STATUS_PENDING],
            'needs_correction' => $byStatus[Application::STATUS_NEEDS_CORRECTION],
            'processing' => $byStatus[Application::STATUS_PROCESSING],
            'ready_for_pickup' => $byStatus[Application::STATUS_READY],
            'picked_up' => $byStatus[Application::STATUS_PICKED_UP],
            'rejected' => $byStatus[Application::STATUS_REJECTED],
            'paid_revenue' => $paidRevenue,
            'paid_transactions' => $paidTransactions,
        ];
    }

    /**
     * @return list<array{date: string, label: string, count: int}>
     */
    public function getDailyApplicationTrend(int $days = 7): array
    {
        $start = now()->subDays($days - 1)->startOfDay();

        $rows = Application::where('status', '!=', Application::STATUS_DRAFT)
            ->where('created_at', '>=', $start)
            ->get(['created_at'])
            ->groupBy(fn (Application $app): string => $app->created_at?->format('Y-m-d') ?? '');

        $trend = [];
        for ($i = $days - 1; $i >= 0; $i--) {
            $day = now()->subDays($i);
            $key = $day->format('Y-m-d');
            $trend[] = [
                'date' => $key,
                'label' => $day->translatedFormat('d M'),
                'count' => isset($rows[$key]) ? $rows[$key]->count() : 0,
            ];
        }

        return $trend;
    }

    /**
     * @return list<array{
     *     id: int,
     *     registration_number: string,
     *     status: string,
     *     created_at: string|null,
     *     applicant_name: string,
     *     service_name: string
     * }>
     */
    public function getRecentApplicationsForStaff(int $limit = 5): array
    {
        $monthStart = now()->startOfMonth();
        $monthEnd = now()->endOfMonth();

        return array_values(Application::where('status', '!=', Application::STATUS_DRAFT)
            ->where(function ($q) use ($monthStart, $monthEnd): void {
                $q->whereBetween('created_at', [$monthStart, $monthEnd])
                    ->orWhereIn('status', [
                        Application::STATUS_PENDING,
                        Application::STATUS_NEEDS_CORRECTION,
                        Application::STATUS_PROCESSING,
                        Application::STATUS_READY,
                    ]);
            })
            ->with(['user:id,name', 'service:id,name'])
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get()
            ->map(fn (Application $app): array => [
                'id' => $app->id,
                'registration_number' => $app->registration_number,
                'status' => $app->status,
                'created_at' => $app->created_at?->toIso8601String(),
                'applicant_name' => $app->user->name ?? 'Masyarakat',
                'service_name' => $app->service->name ?? '-',
            ])
            ->values()
            ->all());
    }

    /**
     * @return array<string, int>
     */
    public function getStaffStatusCounts(): array
    {
        return $this->getDashboardStatistics()['by_status'];
    }

    public function getMasyarakatDashboardData(User $user): array
    {
        $statusCounts = Application::where('user_id', $user->id)
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $recentApplications = Application::where('user_id', $user->id)
            ->with('service:id,name,code')
            ->orderByDesc('created_at')
            ->limit(5)
            ->get();

        return [
            'statusCounts' => $statusCounts,
            'recentApplications' => $recentApplications,
        ];
    }
}
