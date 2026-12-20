<?php

namespace App\Http\Controllers\Web;

use App\Exceptions\BadRequestException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Application\CreatePaymentRequest;
use App\Models\Application;
use App\Models\Payment;
use App\Services\Payment\MidtransService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function __construct(
        private readonly MidtransService $midtransService,
    ) {}

    public function show(Request $request, Application $application): Response|RedirectResponse
    {
        if ($application->user_id !== $request->user()->id) {
            abort(403);
        }

        $application->load([
            'service:id,code,name,fee_amount',
            'latestPayment',
        ]);

        if (
            $application->status === Application::STATUS_AWAITING_PAYMENT &&
            $application->latestPayment instanceof Payment &&
            $application->latestPayment->status === Payment::STATUS_PENDING &&
            $application->latestPayment->payment_request_id
        ) {
            try {
                $this->midtransService->syncPaymentStatus($application->latestPayment);
                $application->refresh()->load([
                    'service:id,code,name,fee_amount',
                    'latestPayment',
                ]);
            } catch (BadRequestException) {
            }
        }

        if ($application->status !== Application::STATUS_AWAITING_PAYMENT) {
            if ($application->latestPayment?->isPaid()) {
                return redirect()->route('applications.show', $application)->with('flash', [
                    'type' => 'success',
                    'message' => 'Pembayaran untuk pengajuan ini telah lunas.',
                ]);
            }

            return redirect()->route('applications.show', $application)->with('flash', [
                'type' => 'error',
                'message' => 'Pengajuan ini tidak sedang menunggu pembayaran.',
            ]);
        }

        return Inertia::render('applications/payment', [
            'application' => $application,
            'channels' => MidtransService::channelCatalog(),
        ]);
    }

    public function pay(CreatePaymentRequest $request, Application $application): RedirectResponse
    {
        if ($application->user_id !== $request->user()->id) {
            abort(403);
        }

        if ($application->status !== Application::STATUS_AWAITING_PAYMENT) {
            return back()->with('flash', [
                'type' => 'error',
                'message' => 'Pengajuan ini tidak sedang menunggu pembayaran.',
            ]);
        }

        try {
            $this->midtransService->createCharge(
                $application,
                $request->validated('channel_code'),
            );

            return back()->with('flash', [
                'type' => 'success',
                'message' => 'Instruksi pembayaran berhasil dibuat. Silakan selesaikan pembayaran.',
            ]);
        } catch (BadRequestException $e) {
            return back()->with('flash', [
                'type' => 'error',
                'message' => $e->getMessage(),
            ]);
        }
    }

    public function sync(Request $request, Application $application): RedirectResponse
    {
        if ($application->user_id !== $request->user()->id) {
            abort(403);
        }

        $payment = $application->latestPayment;
        if (! $payment instanceof Payment) {
            return back()->with('flash', [
                'type' => 'error',
                'message' => 'Belum ada tagihan pembayaran untuk pengajuan ini.',
            ]);
        }

        try {
            $updated = $this->midtransService->syncPaymentStatus($payment);

            if ($updated->isPaid()) {
                return redirect()->route('applications.show', $application)->with('flash', [
                    'type' => 'success',
                    'message' => 'Pembayaran berhasil dikonfirmasi. Pengajuan masuk ke antrean verifikasi.',
                ]);
            }

            if ($updated->status === Payment::STATUS_EXPIRED) {
                return back()->with('flash', [
                    'type' => 'error',
                    'message' => 'Tagihan pembayaran telah kedaluwarsa. Silakan pilih metode pembayaran untuk membuat tagihan baru.',
                ]);
            }

            return back()->with('flash', [
                'type' => 'info',
                'message' => 'Pembayaran belum diterima. Silakan selesaikan pembayaran sesuai instruksi yang tertera.',
            ]);
        } catch (BadRequestException $e) {
            return back()->with('flash', [
                'type' => 'error',
                'message' => $e->getMessage(),
            ]);
        }
    }
}
