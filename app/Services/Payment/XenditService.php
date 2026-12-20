<?php

namespace App\Services\Payment;

use App\Config\AppConfig;
use App\Exceptions\BadRequestException;
use App\Exceptions\NotFoundException;
use App\Exceptions\UnauthorizedException;
use App\Models\Application;
use App\Models\ApplicationStatusHistory;
use App\Models\AuditLog;
use App\Models\Notification;
use App\Models\Payment;
use App\Models\Role;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class XenditService
{
    private const API_VERSION = '2024-11-11';

    /**
     * @var array<string, array{category: string, method: string, label: string, description: string}>
     */
    public const CHANNELS = [
        'QRIS' => [
            'category' => 'qris',
            'method' => 'QRIS',
            'label' => 'QRIS',
            'description' => 'Scan QR dari GoPay, OVO, DANA, ShopeePay, BCA Mobile, Livin, BRImo, dan aplikasi lainnya',
        ],
        'BCA_VIRTUAL_ACCOUNT' => [
            'category' => 'virtual_account',
            'method' => 'VIRTUAL_ACCOUNT',
            'label' => 'BCA Virtual Account',
            'description' => 'Transfer melalui ATM, KlikBCA, atau myBCA',
        ],
        'BNI_VIRTUAL_ACCOUNT' => [
            'category' => 'virtual_account',
            'method' => 'VIRTUAL_ACCOUNT',
            'label' => 'BNI Virtual Account',
            'description' => 'Transfer melalui ATM BNI atau BNI Mobile Banking',
        ],
        'BRI_VIRTUAL_ACCOUNT' => [
            'category' => 'virtual_account',
            'method' => 'VIRTUAL_ACCOUNT',
            'label' => 'BRI Virtual Account',
            'description' => 'Transfer melalui ATM BRI atau BRImo',
        ],
        'MANDIRI_VIRTUAL_ACCOUNT' => [
            'category' => 'virtual_account',
            'method' => 'VIRTUAL_ACCOUNT',
            'label' => 'Mandiri Virtual Account',
            'description' => 'Transfer melalui ATM Mandiri atau Livin by Mandiri',
        ],
        'PERMATA_VIRTUAL_ACCOUNT' => [
            'category' => 'virtual_account',
            'method' => 'VIRTUAL_ACCOUNT',
            'label' => 'Permata Virtual Account',
            'description' => 'Transfer melalui ATM Permata atau PermataMobile X',
        ],
        'BSI_VIRTUAL_ACCOUNT' => [
            'category' => 'virtual_account',
            'method' => 'VIRTUAL_ACCOUNT',
            'label' => 'BSI Virtual Account',
            'description' => 'Transfer melalui ATM BSI atau BYOND by BSI',
        ],
        'DANA' => [
            'category' => 'ewallet',
            'method' => 'EWALLET',
            'label' => 'DANA',
            'description' => 'Pembayaran instan melalui akun DANA',
        ],
        'SHOPEEPAY' => [
            'category' => 'ewallet',
            'method' => 'EWALLET',
            'label' => 'ShopeePay',
            'description' => 'Pembayaran instan melalui aplikasi ShopeePay',
        ],
        'OVO' => [
            'category' => 'ewallet',
            'method' => 'EWALLET',
            'label' => 'OVO',
            'description' => 'Pembayaran instan melalui notifikasi aplikasi OVO',
        ],
        'LINKAJA' => [
            'category' => 'ewallet',
            'method' => 'EWALLET',
            'label' => 'LinkAja',
            'description' => 'Pembayaran instan melalui aplikasi LinkAja',
        ],
        'ALFAMART' => [
            'category' => 'retail',
            'method' => 'OVER_THE_COUNTER',
            'label' => 'Alfamart / Alfamidi',
            'description' => 'Bayar tunai di kasir gerai Alfamart terdekat',
        ],
        'INDOMARET' => [
            'category' => 'retail',
            'method' => 'OVER_THE_COUNTER',
            'label' => 'Indomaret',
            'description' => 'Bayar tunai di kasir gerai Indomaret terdekat',
        ],
    ];

    /**
     * @return list<string>
     */
    public static function supportedChannelCodes(): array
    {
        return array_keys(self::CHANNELS);
    }

    /**
     * @return list<array{code: string, category: string, method: string, label: string, description: string}>
     */
    public static function channelCatalog(): array
    {
        $catalog = [];
        foreach (self::CHANNELS as $code => $meta) {
            $catalog[] = [
                'code' => $code,
                'category' => $meta['category'],
                'method' => $meta['method'],
                'label' => $meta['label'],
                'description' => $meta['description'],
            ];
        }

        return $catalog;
    }

    public function createPaymentRequest(Application $application, string $channelCode, ?string $mobileNumber = null): Payment
    {
        if (! isset(self::CHANNELS[$channelCode])) {
            throw new BadRequestException('Metode pembayaran tidak dikenali.');
        }

        $secretKey = AppConfig::getXenditSecretKey();
        if ($secretKey === '') {
            throw new BadRequestException('Konfigurasi kunci pembayaran Xendit belum diatur.');
        }

        $application->loadMissing(['service', 'user.profile']);
        $amount = (int) $application->service->fee_amount;

        if ($amount <= 0) {
            throw new BadRequestException('Layanan ini tidak memerlukan pembayaran.');
        }

        $existingPending = $application->payments()
            ->where('status', Payment::STATUS_PENDING)
            ->where('payment_channel', $channelCode)
            ->where('amount', $amount)
            ->where(function ($query) {
                $query->whereNull('expires_at')
                    ->orWhere('expires_at', '>', now());
            })
            ->first();

        if ($existingPending) {
            return $existingPending;
        }

        $channelMeta = self::CHANNELS[$channelCode];
        $referenceId = "SPS-PAY-{$application->registration_number}-".Str::upper(Str::random(6));
        $baseUrl = AppConfig::getXenditBaseUrl();
        $expiresAt = now()->addDay();

        $body = [
            'reference_id' => $referenceId,
            'type' => 'PAY',
            'country' => 'ID',
            'currency' => 'IDR',
            'request_amount' => $amount,
            'channel_code' => $channelCode,
            'channel_properties' => $this->buildChannelProperties(
                $application,
                $channelCode,
                $channelMeta['category'],
                $expiresAt,
                $mobileNumber,
            ),
            'description' => "Pembayaran {$application->service->name} ({$application->registration_number})",
        ];

        $response = Http::withBasicAuth($secretKey, '')
            ->withHeaders(['api-version' => self::API_VERSION])
            ->acceptJson()
            ->timeout(15)
            ->post("{$baseUrl}/v3/payment_requests", $body);

        if (! $response->successful()) {
            Log::error('Xendit create payment request failed', [
                'application_id' => $application->id,
                'channel_code' => $channelCode,
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            $errorDetail = $response->json('message') ?? $response->json('error_code');
            $suffix = is_string($errorDetail) && $errorDetail !== '' ? " ({$errorDetail})" : '';

            throw new BadRequestException("Gagal membuat tagihan pembayaran Xendit{$suffix}. Silakan pilih metode lain atau coba lagi.");
        }

        /** @var array<string, mixed> $data */
        $data = $response->json() ?? [];
        $extracted = $this->extractPaymentAction($data);

        $application->payments()
            ->where('status', Payment::STATUS_PENDING)
            ->update(['status' => Payment::STATUS_EXPIRED]);

        $payment = Payment::create([
            'application_id' => $application->id,
            'user_id' => $application->user_id,
            'external_id' => $referenceId,
            'payment_request_id' => isset($data['payment_request_id']) ? (string) $data['payment_request_id'] : null,
            'invoice_url' => $extracted['url'],
            'payment_code' => $extracted['code'],
            'action_type' => $extracted['type'],
            'amount' => $amount,
            'status' => Payment::STATUS_PENDING,
            'payment_method' => $channelMeta['method'],
            'payment_channel' => $channelCode,
            'expires_at' => $expiresAt,
            'raw_payload' => $data,
        ]);

        AuditLog::log('payment_request_created', 'payment', $payment->id, $application->user_id, [
            'reference_id' => $referenceId,
            'channel_code' => $channelCode,
            'amount' => $amount,
        ]);

        if (strtoupper((string) ($data['status'] ?? '')) === 'SUCCEEDED') {
            return $this->markAsPaid($payment, $data);
        }

        return $payment;
    }

    public function syncPaymentStatus(Payment $payment): Payment
    {
        if ($payment->isPaid()) {
            return $payment;
        }

        $secretKey = AppConfig::getXenditSecretKey();
        if ($secretKey === '') {
            throw new BadRequestException('Konfigurasi kunci pembayaran Xendit belum diatur.');
        }

        $baseUrl = AppConfig::getXenditBaseUrl();

        if ($payment->payment_request_id) {
            $response = Http::withBasicAuth($secretKey, '')
                ->withHeaders(['api-version' => self::API_VERSION])
                ->acceptJson()
                ->timeout(15)
                ->get("{$baseUrl}/v3/payment_requests/{$payment->payment_request_id}");

            if (! $response->successful()) {
                throw new BadRequestException('Gagal memeriksa status pembayaran dari Xendit.');
            }

            /** @var array<string, mixed> $data */
            $data = $response->json() ?? [];

            return $this->applyPaymentRequestPayload($payment, $data);
        }

        if ($payment->xendit_invoice_id) {
            $response = Http::withBasicAuth($secretKey, '')
                ->acceptJson()
                ->timeout(15)
                ->get("{$baseUrl}/v2/invoices/{$payment->xendit_invoice_id}");

            if (! $response->successful()) {
                throw new BadRequestException('Gagal memeriksa status pembayaran dari Xendit.');
            }

            /** @var array<string, mixed> $data */
            $data = $response->json() ?? [];

            return $this->applyLegacyInvoicePayload($payment, $data);
        }

        throw new BadRequestException('Referensi pembayaran Xendit tidak ditemukan.');
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    public function handleWebhook(array $payload, ?string $callbackToken): Payment
    {
        $expectedToken = AppConfig::getXenditWebhookToken();
        if ($expectedToken === '' || ! hash_equals($expectedToken, (string) $callbackToken)) {
            throw new UnauthorizedException('Token webhook Xendit tidak valid.');
        }

        if (isset($payload['data']) && is_array($payload['data'])) {
            /** @var array<string, mixed> $data */
            $data = $payload['data'];
            $referenceId = (string) ($data['reference_id'] ?? '');
            $paymentRequestId = (string) ($data['payment_request_id'] ?? '');

            $payment = Payment::query()
                ->when($referenceId !== '', fn ($q) => $q->where('external_id', $referenceId))
                ->when($referenceId === '' && $paymentRequestId !== '', fn ($q) => $q->where('payment_request_id', $paymentRequestId))
                ->first();

            if (! $payment) {
                throw new NotFoundException('Data pembayaran tidak ditemukan.');
            }

            return $this->applyV3WebhookPayload($payment, (string) ($payload['event'] ?? ''), $data);
        }

        $externalId = isset($payload['external_id']) ? (string) $payload['external_id'] : '';
        $invoiceId = isset($payload['id']) ? (string) $payload['id'] : '';

        $payment = Payment::query()
            ->when($externalId !== '', fn ($q) => $q->where('external_id', $externalId))
            ->when($externalId === '' && $invoiceId !== '', fn ($q) => $q->where('xendit_invoice_id', $invoiceId))
            ->first();

        if (! $payment) {
            throw new NotFoundException('Data pembayaran tidak ditemukan.');
        }

        return $this->applyLegacyInvoicePayload($payment, $payload);
    }

    /**
     * @return array<string, mixed>
     */
    private function buildChannelProperties(
        Application $application,
        string $channelCode,
        string $category,
        CarbonInterface $expiresAt,
        ?string $mobileNumber,
    ): array {
        $applicantName = substr(trim($application->user->name ?: 'Pemohon SIPESAT'), 0, 50);
        $returnUrl = route('applications.payment', $application);

        if ($category === 'virtual_account') {
            return [
                'display_name' => $applicantName,
                'expires_at' => $expiresAt->toIso8601String(),
            ];
        }

        if ($category === 'ewallet') {
            $props = [
                'success_return_url' => "{$returnUrl}?payment=success",
                'failure_return_url' => "{$returnUrl}?payment=failed",
            ];

            if ($channelCode === 'OVO') {
                $normalized = $this->normalizeIndonesianMobile($mobileNumber);
                if ($normalized !== null) {
                    $props['account_mobile_number'] = $normalized;
                }
            }

            return $props;
        }

        if ($category === 'retail') {
            return [
                'payer_name' => $applicantName,
                'expires_at' => $expiresAt->toIso8601String(),
            ];
        }

        return [
            'expires_at' => $expiresAt->toIso8601String(),
        ];
    }

    private function normalizeIndonesianMobile(?string $phone): ?string
    {
        if (! is_string($phone) || trim($phone) === '') {
            return null;
        }

        $digits = preg_replace('/[^0-9]/', '', $phone) ?? '';
        if ($digits === '') {
            return null;
        }

        if (str_starts_with($digits, '0')) {
            return '+62'.substr($digits, 1);
        }

        if (str_starts_with($digits, '62')) {
            return '+'.$digits;
        }

        return '+62'.$digits;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array{type: string|null, code: string|null, url: string|null}
     */
    private function extractPaymentAction(array $data): array
    {
        $actions = is_array($data['actions'] ?? null) ? $data['actions'] : [];
        $type = null;
        $code = null;
        $url = null;

        foreach ($actions as $action) {
            if (! is_array($action)) {
                continue;
            }

            $descriptor = (string) ($action['descriptor'] ?? '');
            $value = (string) ($action['value'] ?? '');

            if ($value === '') {
                continue;
            }

            if (in_array($descriptor, ['QR_STRING', 'VIRTUAL_ACCOUNT_NUMBER', 'PAYMENT_CODE'], true)) {
                $type = $descriptor;
                $code = $value;
            } elseif (in_array($descriptor, ['WEB_URL', 'DEEPLINK_URL'], true)) {
                $type ??= $descriptor;
                $url = $value;
            }
        }

        return [
            'type' => $type,
            'code' => $code,
            'url' => $url,
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function applyV3WebhookPayload(Payment $payment, string $event, array $data): Payment
    {
        $status = strtoupper((string) ($data['status'] ?? ''));

        if ($event === 'payment.capture' || $event === 'payment.succeeded' || $status === 'SUCCEEDED') {
            return $this->markAsPaid($payment, $data);
        }

        if (in_array($status, ['EXPIRED', 'CANCELED'], true) && ! $payment->isPaid()) {
            $payment->update([
                'status' => Payment::STATUS_EXPIRED,
                'raw_payload' => $data,
            ]);
        } elseif ($event === 'payment.failure' || $status === 'FAILED') {
            $payment->update([
                'status' => Payment::STATUS_FAILED,
                'raw_payload' => $data,
            ]);
        }

        return $payment->fresh();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function applyPaymentRequestPayload(Payment $payment, array $data): Payment
    {
        $prStatus = strtoupper((string) ($data['status'] ?? ''));
        $latestPayment = is_array($data['latest_payment'] ?? null) ? $data['latest_payment'] : [];
        $lpStatus = strtoupper((string) ($latestPayment['status'] ?? ''));

        if ($prStatus === 'SUCCEEDED' || $lpStatus === 'SUCCEEDED') {
            return $this->markAsPaid($payment, $data);
        }

        if (in_array($prStatus, ['EXPIRED', 'CANCELED'], true) && ! $payment->isPaid()) {
            $payment->update([
                'status' => Payment::STATUS_EXPIRED,
                'raw_payload' => $data,
            ]);
        } elseif (in_array($prStatus, ['FAILED'], true) || $lpStatus === 'FAILED') {
            $payment->update([
                'status' => Payment::STATUS_FAILED,
                'raw_payload' => $data,
            ]);
        }

        return $payment->fresh();
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function applyLegacyInvoicePayload(Payment $payment, array $payload): Payment
    {
        $remoteStatus = strtoupper((string) ($payload['status'] ?? ''));

        if (in_array($remoteStatus, ['PAID', 'SETTLED'], true)) {
            return $this->markAsPaid($payment, $payload);
        }

        if ($remoteStatus === 'EXPIRED' && ! $payment->isPaid()) {
            $payment->update([
                'status' => Payment::STATUS_EXPIRED,
                'raw_payload' => $payload,
            ]);
        }

        return $payment->fresh();
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function markAsPaid(Payment $payment, array $payload): Payment
    {
        return DB::transaction(function () use ($payment, $payload): Payment {
            /** @var Payment $lockedPayment */
            $lockedPayment = Payment::whereKey($payment->id)->lockForUpdate()->firstOrFail();

            if ($lockedPayment->isPaid()) {
                return $lockedPayment;
            }

            $paidAt = isset($payload['paid_at'])
                ? Carbon::parse((string) $payload['paid_at'])
                : now();

            $lockedPayment->update([
                'status' => Payment::STATUS_PAID,
                'payment_method' => isset($payload['payment_method'])
                    ? (string) $payload['payment_method']
                    : $lockedPayment->payment_method,
                'payment_channel' => isset($payload['payment_channel'])
                    ? (string) $payload['payment_channel']
                    : (isset($payload['channel_code']) ? (string) $payload['channel_code'] : $lockedPayment->payment_channel),
                'paid_at' => $paidAt,
                'raw_payload' => $payload,
            ]);

            /** @var Application $application */
            $application = Application::whereKey($lockedPayment->application_id)->lockForUpdate()->firstOrFail();

            if ($application->status === Application::STATUS_AWAITING_PAYMENT) {
                $application->update([
                    'status' => Application::STATUS_PENDING,
                    'submitted_at' => $application->submitted_at ?? now(),
                ]);

                ApplicationStatusHistory::create([
                    'application_id' => $application->id,
                    'from_status' => Application::STATUS_AWAITING_PAYMENT,
                    'to_status' => Application::STATUS_PENDING,
                    'actor_user_id' => $application->user_id,
                    'public_note' => 'Pembayaran berhasil dikonfirmasi.',
                ]);

                Notification::create([
                    'user_id' => $application->user_id,
                    'application_id' => $application->id,
                    'type' => 'payment_paid',
                    'title' => 'Pembayaran Berhasil',
                    'message' => "Pembayaran untuk pengajuan {$application->registration_number} telah diterima. Berkas Anda kini menunggu verifikasi petugas.",
                ]);

                $staffIds = User::whereHas('role', fn ($q) => $q->whereIn('code', [Role::PETUGAS, Role::ADMIN]))
                    ->where('account_status', 'active')
                    ->pluck('id');

                foreach ($staffIds as $staffId) {
                    Notification::create([
                        'user_id' => $staffId,
                        'application_id' => $application->id,
                        'type' => 'application_submitted',
                        'title' => 'Pengajuan Baru Siap Diverifikasi',
                        'message' => "Pengajuan {$application->registration_number} telah lunas dan menunggu verifikasi.",
                    ]);
                }
            }

            AuditLog::log('payment_paid', 'payment', $lockedPayment->id, $application->user_id, [
                'external_id' => $lockedPayment->external_id,
                'amount' => $lockedPayment->amount,
                'payment_method' => $lockedPayment->payment_method,
                'payment_channel' => $lockedPayment->payment_channel,
            ]);

            return $lockedPayment->fresh();
        });
    }
}
