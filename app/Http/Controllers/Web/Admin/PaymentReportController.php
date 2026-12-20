<?php

namespace App\Http\Controllers\Web\Admin;

use App\Exceptions\BadRequestException;
use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Service;
use App\Services\Admin\PaymentReportService;
use App\Services\Payment\MidtransService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class PaymentReportController extends Controller
{
    public function __construct(
        private readonly PaymentReportService $paymentReportService,
        private readonly MidtransService $midtransService,
    ) {}

    public function index(Request $request): Response
    {
        $fromInput = $request->query('from');
        $toInput = $request->query('to');
        $serviceInput = $request->query('service_id');
        $status = $request->query('status');
        $method = $request->query('method');
        $search = $request->query('search');

        $from = $this->parseDate($fromInput);
        $to = $this->parseDate($toInput);
        $serviceId = $serviceInput && $serviceInput !== 'all' ? (int) $serviceInput : null;
        $statusFilter = is_string($status) && $status !== '' ? $status : Payment::STATUS_PAID;
        $methodFilter = is_string($method) ? $method : null;
        $searchFilter = is_string($search) ? $search : null;

        return Inertia::render('admin/payments/index', [
            'summary' => $this->paymentReportService->getSummary($from, $to, $serviceId, null, $methodFilter, $searchFilter),
            'payments' => $this->paymentReportService->getPaginatedPayments($from, $to, $serviceId, $statusFilter, $methodFilter, $searchFilter),
            'exportPayments' => $this->paymentReportService->getExportPayments($from, $to, $serviceId, $statusFilter, $methodFilter, $searchFilter),
            'services' => Service::select('id', 'code', 'name')->orderBy('sort_order')->get(),
            'filters' => [
                'from' => $fromInput,
                'to' => $toInput,
                'status' => $statusFilter,
                'method' => $methodFilter,
                'service_id' => $serviceInput,
                'search' => $searchFilter,
            ],
        ]);
    }

    public function sync(Payment $payment): RedirectResponse
    {
        try {
            $updated = $this->midtransService->syncPaymentStatus($payment);

            if ($updated->isPaid()) {
                return back()->with('flash', [
                    'type' => 'success',
                    'message' => "Pembayaran {$updated->external_id} berhasil dikonfirmasi lunas.",
                ]);
            }

            if ($updated->status === Payment::STATUS_EXPIRED) {
                return back()->with('flash', [
                    'type' => 'info',
                    'message' => "Tagihan {$updated->external_id} berstatus kedaluwarsa.",
                ]);
            }

            return back()->with('flash', [
                'type' => 'info',
                'message' => "Tagihan {$updated->external_id} masih menunggu pembayaran.",
            ]);
        } catch (BadRequestException $e) {
            return back()->with('flash', [
                'type' => 'error',
                'message' => $e->getMessage(),
            ]);
        }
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
