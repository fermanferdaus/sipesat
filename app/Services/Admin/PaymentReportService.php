<?php

namespace App\Services\Admin;

use App\Models\Payment;
use Carbon\CarbonInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class PaymentReportService
{
    /**
     * @return array{
     *     total_transactions: int,
     *     paid_count: int,
     *     paid_revenue: int,
     *     pending_count: int,
     *     pending_amount: int,
     *     expired_or_failed_count: int,
     *     by_method: list<array{method: string, count: int, revenue: int}>,
     *     by_service: list<array{service: string, count: int, revenue: int}>
     * }
     */
    public function getSummary(
        ?CarbonInterface $from = null,
        ?CarbonInterface $to = null,
        ?int $serviceId = null,
        ?string $status = null,
        ?string $method = null,
        ?string $search = null,
    ): array {
        $baseQuery = $this->filteredQuery($from, $to, $serviceId, $status, $method, $search);

        $rows = (clone $baseQuery)
            ->with('application.service:id,name')
            ->get(['id', 'application_id', 'amount', 'status', 'payment_method']);

        $paid = $rows->where('status', Payment::STATUS_PAID);
        $pending = $rows->where('status', Payment::STATUS_PENDING);
        $failedOrExpired = $rows->whereIn('status', [Payment::STATUS_EXPIRED, Payment::STATUS_FAILED]);

        $byMethod = array_values($rows
            ->groupBy(fn (Payment $payment): string => $payment->payment_method ?: 'Lainnya')
            ->map(fn (Collection $group, string $methodName): array => [
                'method' => $methodName,
                'count' => $group->count(),
                'revenue' => (int) $group->where('status', Payment::STATUS_PAID)->sum('amount'),
            ])
            ->sortByDesc('count')
            ->values()
            ->all());

        $byService = array_values($rows
            ->groupBy(fn (Payment $payment): string => $payment->application->service->name ?? 'Layanan Lainnya')
            ->map(fn (Collection $group, string $serviceName): array => [
                'service' => $serviceName,
                'count' => $group->count(),
                'revenue' => (int) $group->where('status', Payment::STATUS_PAID)->sum('amount'),
            ])
            ->sortByDesc('revenue')
            ->values()
            ->all());

        return [
            'total_transactions' => $rows->count(),
            'paid_count' => $paid->count(),
            'paid_revenue' => (int) $paid->sum('amount'),
            'pending_count' => $pending->count(),
            'pending_amount' => (int) $pending->sum('amount'),
            'expired_or_failed_count' => $failedOrExpired->count(),
            'by_method' => $byMethod,
            'by_service' => $byService,
        ];
    }

    /**
     * @return LengthAwarePaginator<int, Payment>
     */
    public function getPaginatedPayments(
        ?CarbonInterface $from = null,
        ?CarbonInterface $to = null,
        ?int $serviceId = null,
        ?string $status = null,
        ?string $method = null,
        ?string $search = null,
        int $perPage = 15,
    ): LengthAwarePaginator {
        return $this->filteredQuery($from, $to, $serviceId, $status, $method, $search)
            ->with([
                'application:id,registration_number,status,service_id',
                'application.service:id,code,name',
                'user:id,name,email',
            ])
            ->orderByDesc('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * @return Collection<int, array{
     *     id: int,
     *     external_id: string,
     *     registration_number: string,
     *     applicant_name: string,
     *     service_name: string,
     *     payment_method: string,
     *     payment_channel: string,
     *     amount: int,
     *     status: string,
     *     paid_at: string|null,
     *     created_at: string|null
     * }>
     */
    public function getExportPayments(
        ?CarbonInterface $from = null,
        ?CarbonInterface $to = null,
        ?int $serviceId = null,
        ?string $status = null,
        ?string $method = null,
        ?string $search = null,
    ): Collection {
        return $this->filteredQuery($from, $to, $serviceId, $status, $method, $search)
            ->with([
                'application:id,registration_number,service_id',
                'application.service:id,name',
                'user:id,name',
            ])
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Payment $payment): array => [
                'id' => $payment->id,
                'external_id' => $payment->external_id,
                'registration_number' => $payment->application->registration_number ?? '-',
                'applicant_name' => $payment->user->name ?? '-',
                'service_name' => $payment->application->service->name ?? '-',
                'payment_method' => $payment->payment_method ?? '-',
                'payment_channel' => $payment->payment_channel ?? '-',
                'amount' => $payment->amount,
                'status' => $payment->status,
                'paid_at' => $payment->paid_at?->toIso8601String(),
                'created_at' => $payment->created_at?->toIso8601String(),
            ]);
    }

    /**
     * @return Builder<Payment>
     */
    private function filteredQuery(
        ?CarbonInterface $from,
        ?CarbonInterface $to,
        ?int $serviceId,
        ?string $status,
        ?string $method,
        ?string $search,
    ): Builder {
        $query = Payment::query();

        if ($from) {
            $query->where('created_at', '>=', $from->copy()->startOfDay());
        }

        if ($to) {
            $query->where('created_at', '<=', $to->copy()->endOfDay());
        }

        if ($serviceId) {
            $query->whereHas('application', fn (Builder $q) => $q->where('service_id', $serviceId));
        }

        if ($status && $status !== 'all') {
            $query->where('status', $status);
        }

        if ($method && $method !== 'all') {
            $query->where('payment_method', $method);
        }

        if ($search !== null && trim($search) !== '') {
            $term = trim($search);
            $query->where(function (Builder $q) use ($term): void {
                $q->where('external_id', 'like', "%{$term}%")
                    ->orWhere('payment_request_id', 'like', "%{$term}%")
                    ->orWhereHas('application', fn (Builder $appQ) => $appQ->where('registration_number', 'like', "%{$term}%"))
                    ->orWhereHas('user', fn (Builder $userQ) => $userQ->where('name', 'like', "%{$term}%"));
            });
        }

        return $query;
    }
}
