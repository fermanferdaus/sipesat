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
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class MidtransService
{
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
            'label' => 'Mandiri Bill Payment',
            'description' => 'Bayar melalui ATM Mandiri atau Livin by Mandiri (Multipayment)',
        ],
        'PERMATA_VIRTUAL_ACCOUNT' => [
            'category' => 'virtual_account',
            'method' => 'VIRTUAL_ACCOUNT',
            'label' => 'Permata Virtual Account',
            'description' => 'Transfer melalui ATM Permata atau PermataMobile X',
        ],
        'GOPAY' => [
            'category' => 'ewallet',
            'method' => 'EWALLET',
            'label' => 'GoPay',
            'description' => 'Pembayaran instan melalui aplikasi Gojek / GoPay',
        ],
        'SHOPEEPAY' => [
            'category' => 'ewallet',
            'method' => 'EWALLET',
            'label' => 'ShopeePay',
            'description' => 'Pembayaran instan melalui aplikasi ShopeePay',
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

    public function createCharge(Application $application, string $channelCode): Payment
    {
        if (! isset(self::CHANNELS[$channelCode])) {
            throw new BadRequestException('Metode pembayaran tidak dikenali.');
        }

        $application->loadMissing(['service', 'user']);

        if ($application->status !== Application::STATUS_AWAITING_PAYMENT) {
            throw new BadRequestException('Permohonan tidak sedang menunggu pembayaran.');
        }

        $amount = (int) ($application->service->fee_amount ?? 0);
        if ($amount <= 0) {
            throw new BadRequestException('Layanan ini tidak memerlukan pembayaran.');
        }

        $serverKey = AppConfig::getMidtransServerKey();
        if ($serverKey === '') {
            throw new BadRequestException('Konfigurasi Server Key Midtrans belum diatur. Hubungi administrator.');
        }

        $existingPending = $application->payments()
            ->where('status', Payment::STATUS_PENDING)
            ->where('payment_channel', $channelCode)
            ->where('amount', $amount)
            ->where(function ($query): void {
                $query->whereNull('expires_at')
                    ->orWhere('expires_at', '>', now());
            })
            ->first();

        if ($existingPending) {
            return $existingPending;
        }

        $channelMeta = self::CHANNELS[$channelCode];
        $orderId = "SPS-PAY-{$application->registration_number}-".Str::upper(Str::random(6));
        $baseUrl = AppConfig::getMidtransBaseUrl();
        $expiresAt = now()->addDay();

        $body = $this->buildChargePayload($application, $channelCode, $orderId, $amount);

        $response = Http::withBasicAuth($serverKey, '')
            ->acceptJson()
            ->timeout(15)
            ->post("{$baseUrl}/v2/charge", $body);

        /** @var array<string, mixed> $data */
        $data = $response->json() ?? [];
        $statusCode = (string) ($data['status_code'] ?? '');

        if (! $response->successful() || ! in_array($statusCode, ['200', '201'], true)) {
            Log::error('Midtrans charge failed', [
                'application_id' => $application->id,
                'channel_code' => $channelCode,
                'http_status' => $response->status(),
                'body' => $response->body(),
            ]);

            $detail = $data['status_message'] ?? null;
            $suffix = is_string($detail) && $detail !== '' ? " ({$detail})" : '';

            throw new BadRequestException("Gagal membuat tagihan pembayaran Midtrans{$suffix}. Silakan pilih metode lain atau coba lagi.");
        }

        $extracted = $this->extractPaymentInstruction($channelCode, $data);

        $payment = DB::transaction(function () use (
            $application,
            $orderId,
            $channelCode,
            $channelMeta,
            $extracted,
            $data,
            $amount,
            $expiresAt,
        ): Payment {
            /** @var Application $lockedApp */
            $lockedApp = Application::whereKey($application->id)->lockForUpdate()->firstOrFail();

            if ($lockedApp->status !== Application::STATUS_AWAITING_PAYMENT) {
                throw new BadRequestException('Status permohonan sudah berubah, pembayaran tidak dapat dibuat.');
            }

            $concurrentPending = $lockedApp->payments()
                ->where('status', Payment::STATUS_PENDING)
                ->where('payment_channel', $channelCode)
                ->where('amount', $amount)
                ->where(function ($query): void {
                    $query->whereNull('expires_at')
                        ->orWhere('expires_at', '>', now());
                })
                ->first();

            if ($concurrentPending) {
                return $concurrentPending;
            }

            $lockedApp->payments()
                ->where('status', Payment::STATUS_PENDING)
                ->update(['status' => Payment::STATUS_EXPIRED]);

            $payment = Payment::create([
                'application_id' => $lockedApp->id,
                'user_id' => $lockedApp->user_id,
                'external_id' => $orderId,
                'payment_request_id' => isset($data['transaction_id']) ? (string) $data['transaction_id'] : null,
                'invoice_url' => $extracted['url'],
                'payment_code' => $extracted['code'],
                'action_type' => $extracted['type'],
                'amount' => $amount,
                'status' => Payment::STATUS_PENDING,
                'payment_method' => $channelMeta['method'],
                'payment_channel' => $channelCode,
                'expires_at' => isset($data['expiry_time'])
                    ? Carbon::parse((string) $data['expiry_time'])
                    : $expiresAt,
                'raw_payload' => $data,
            ]);

            AuditLog::log('payment_request_created', 'payment', $payment->id, $lockedApp->user_id, [
                'order_id' => $orderId,
                'channel_code' => $channelCode,
                'amount' => $amount,
            ]);

            return $payment;
        });

        $txStatus = strtolower((string) ($data['transaction_status'] ?? ''));
        $fraudStatus = strtolower((string) ($data['fraud_status'] ?? 'accept'));

        if ($txStatus === 'settlement' || ($txStatus === 'capture' && $fraudStatus === 'accept')) {
            return $this->markAsPaid($payment, $data);
        }

        return $payment;
    }

    public function syncPaymentStatus(Payment $payment): Payment
    {
        if ($payment->isPaid()) {
            return $payment;
        }

        $serverKey = AppConfig::getMidtransServerKey();
        if ($serverKey === '') {
            throw new BadRequestException('Konfigurasi Server Key Midtrans belum diatur.');
        }

        $baseUrl = AppConfig::getMidtransBaseUrl();

        $response = Http::withBasicAuth($serverKey, '')
            ->acceptJson()
            ->timeout(15)
            ->get("{$baseUrl}/v2/{$payment->external_id}/status");

        if (! $response->successful()) {
            throw new BadRequestException('Gagal memeriksa status pembayaran ke Midtrans.');
        }

        /** @var array<string, mixed> $data */
        $data = $response->json() ?? [];

        return $this->applyTransactionStatus($payment, $data);
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    public function handleWebhook(array $payload): Payment
    {
        $serverKey = AppConfig::getMidtransServerKey();
        if ($serverKey === '') {
            throw new UnauthorizedException('Konfigurasi Server Key Midtrans belum diatur.');
        }

        $orderId = (string) ($payload['order_id'] ?? '');
        $statusCode = (string) ($payload['status_code'] ?? '');
        $grossAmount = (string) ($payload['gross_amount'] ?? '');
        $signatureKey = (string) ($payload['signature_key'] ?? '');

        if ($orderId === '' || $statusCode === '' || $grossAmount === '' || $signatureKey === '') {
            throw new UnauthorizedException('Payload notifikasi Midtrans tidak lengkap.');
        }

        $expectedSignature = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);
        if (! hash_equals($expectedSignature, $signatureKey)) {
            throw new UnauthorizedException('Signature notifikasi Midtrans tidak valid.');
        }

        $payment = Payment::where('external_id', $orderId)->first();
        if (! $payment) {
            throw new NotFoundException('Data pembayaran tidak ditemukan.');
        }

        return $this->applyTransactionStatus($payment, $payload);
    }

    /**
     * @return array<string, mixed>
     */
    private function buildChargePayload(
        Application $application,
        string $channelCode,
        string $orderId,
        int $amount,
    ): array {
        $serviceName = substr(trim($application->service->name ?: 'Layanan SIPESAT'), 0, 50);
        $callbackUrl = route('applications.payment', $application);

        $base = [
            'transaction_details' => [
                'order_id' => $orderId,
                'gross_amount' => $amount,
            ],
            'customer_details' => [
                'first_name' => substr(trim($application->user->name ?: 'Pemohon'), 0, 50),
                'email' => $application->user->email,
            ],
            'item_details' => [
                [
                    'id' => $application->service->code ?? 'SRV',
                    'price' => $amount,
                    'quantity' => 1,
                    'name' => $serviceName,
                ],
            ],
            'custom_expiry' => [
                'expiry_duration' => 24,
                'unit' => 'hour',
            ],
        ];

        return match ($channelCode) {
            'QRIS' => array_merge($base, [
                'payment_type' => 'qris',
            ]),
            'BCA_VIRTUAL_ACCOUNT' => array_merge($base, [
                'payment_type' => 'bank_transfer',
                'bank_transfer' => ['bank' => 'bca'],
            ]),
            'BNI_VIRTUAL_ACCOUNT' => array_merge($base, [
                'payment_type' => 'bank_transfer',
                'bank_transfer' => ['bank' => 'bni'],
            ]),
            'BRI_VIRTUAL_ACCOUNT' => array_merge($base, [
                'payment_type' => 'bank_transfer',
                'bank_transfer' => ['bank' => 'bri'],
            ]),
            'PERMATA_VIRTUAL_ACCOUNT' => array_merge($base, [
                'payment_type' => 'bank_transfer',
                'bank_transfer' => ['bank' => 'permata'],
            ]),
            'MANDIRI_VIRTUAL_ACCOUNT' => array_merge($base, [
                'payment_type' => 'echannel',
                'echannel' => [
                    'bill_info1' => 'Pembayaran:',
                    'bill_info2' => $serviceName,
                ],
            ]),
            'GOPAY' => array_merge($base, [
                'payment_type' => 'gopay',
                'gopay' => [
                    'enable_callback' => true,
                    'callback_url' => "{$callbackUrl}?payment=finish",
                ],
            ]),
            'SHOPEEPAY' => array_merge($base, [
                'payment_type' => 'shopeepay',
                'shopeepay' => [
                    'callback_url' => "{$callbackUrl}?payment=finish",
                ],
            ]),
            'ALFAMART' => array_merge($base, [
                'payment_type' => 'cstore',
                'cstore' => [
                    'store' => 'alfamart',
                    'message' => substr("SIPESAT {$application->registration_number}", 0, 20),
                ],
            ]),
            'INDOMARET' => array_merge($base, [
                'payment_type' => 'cstore',
                'cstore' => [
                    'store' => 'indomaret',
                    'message' => substr("SIPESAT {$application->registration_number}", 0, 20),
                ],
            ]),
            default => throw new BadRequestException('Metode pembayaran tidak didukung.'),
        };
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array{type: string|null, code: string|null, url: string|null}
     */
    private function extractPaymentInstruction(string $channelCode, array $data): array
    {
        $actions = is_array($data['actions'] ?? null) ? $data['actions'] : [];
        $qrUrl = null;
        $deeplinkUrl = null;

        foreach ($actions as $action) {
            if (! is_array($action)) {
                continue;
            }
            $name = (string) ($action['name'] ?? '');
            $url = isset($action['url']) ? (string) $action['url'] : null;

            if ($name === 'generate-qr-code' && $url) {
                $qrUrl = $url;
            } elseif ($name === 'deeplink-redirect' && $url) {
                $deeplinkUrl = $url;
            }
        }

        if ($channelCode === 'MANDIRI_VIRTUAL_ACCOUNT') {
            $billerCode = (string) ($data['biller_code'] ?? '');
            $billKey = (string) ($data['bill_key'] ?? '');
            if ($billKey !== '') {
                return [
                    'type' => 'MANDIRI_BILL',
                    'code' => $billerCode !== '' ? "{$billerCode}:{$billKey}" : $billKey,
                    'url' => null,
                ];
            }
        }

        if (str_ends_with($channelCode, '_VIRTUAL_ACCOUNT')) {
            $vaNumber = null;
            if (is_array($data['va_numbers'] ?? null) && isset($data['va_numbers'][0]['va_number'])) {
                $vaNumber = (string) $data['va_numbers'][0]['va_number'];
            } elseif (isset($data['permata_va_number'])) {
                $vaNumber = (string) $data['permata_va_number'];
            }

            if ($vaNumber !== null && $vaNumber !== '') {
                return [
                    'type' => 'VIRTUAL_ACCOUNT_NUMBER',
                    'code' => $vaNumber,
                    'url' => null,
                ];
            }
        }

        if (in_array($channelCode, ['ALFAMART', 'INDOMARET'], true)) {
            $paymentCode = isset($data['payment_code']) ? (string) $data['payment_code'] : null;
            if ($paymentCode !== null && $paymentCode !== '') {
                return [
                    'type' => 'PAYMENT_CODE',
                    'code' => $paymentCode,
                    'url' => null,
                ];
            }
        }

        if (isset($data['qr_string']) && (string) $data['qr_string'] !== '') {
            return [
                'type' => 'QR_STRING',
                'code' => (string) $data['qr_string'],
                'url' => $qrUrl ?? $deeplinkUrl,
            ];
        }

        if ($deeplinkUrl !== null) {
            return [
                'type' => 'DEEPLINK_URL',
                'code' => $deeplinkUrl,
                'url' => $deeplinkUrl,
            ];
        }

        return [
            'type' => null,
            'code' => null,
            'url' => $qrUrl,
        ];
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function applyTransactionStatus(Payment $payment, array $payload): Payment
    {
        $txStatus = strtolower((string) ($payload['transaction_status'] ?? ''));
        $fraudStatus = strtolower((string) ($payload['fraud_status'] ?? 'accept'));

        if ($txStatus === 'settlement' || ($txStatus === 'capture' && $fraudStatus === 'accept')) {
            return $this->markAsPaid($payment, $payload);
        }

        return DB::transaction(function () use ($payment, $payload, $txStatus): Payment {
            /** @var Payment $lockedPayment */
            $lockedPayment = Payment::whereKey($payment->id)->lockForUpdate()->firstOrFail();

            if ($lockedPayment->isPaid()) {
                return $lockedPayment;
            }

            if ($txStatus === 'expire') {
                $lockedPayment->update([
                    'status' => Payment::STATUS_EXPIRED,
                    'raw_payload' => $payload,
                ]);

                return $lockedPayment->fresh() ?? $lockedPayment;
            }

            if (in_array($txStatus, ['cancel', 'deny', 'failure'], true)) {
                $lockedPayment->update([
                    'status' => Payment::STATUS_FAILED,
                    'raw_payload' => $payload,
                ]);

                return $lockedPayment->fresh() ?? $lockedPayment;
            }

            $lockedPayment->update(['raw_payload' => $payload]);

            return $lockedPayment->fresh() ?? $lockedPayment;
        });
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

            $paidAtRaw = $payload['settlement_time'] ?? $payload['transaction_time'] ?? null;
            $paidAt = $paidAtRaw ? Carbon::parse((string) $paidAtRaw) : now();

            $lockedPayment->update([
                'status' => Payment::STATUS_PAID,
                'payment_request_id' => isset($payload['transaction_id'])
                    ? (string) $payload['transaction_id']
                    : $lockedPayment->payment_request_id,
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
                    'changed_by' => $application->user_id,
                    'note' => 'Pembayaran diterima dan terkonfirmasi otomatis.',
                ]);

                Notification::create([
                    'user_id' => $application->user_id,
                    'application_id' => $application->id,
                    'type' => 'payment_confirmed',
                    'title' => 'Pembayaran Berhasil Dikonfirmasi',
                    'message' => "Pembayaran untuk permohonan {$application->registration_number} telah diterima. Berkas Anda masuk antrean verifikasi petugas.",
                ]);

                $staffIds = User::whereHas('role', fn ($q) => $q->whereIn('code', [Role::ADMIN, Role::PETUGAS]))
                    ->pluck('id');

                foreach ($staffIds as $staffId) {
                    Notification::create([
                        'user_id' => $staffId,
                        'application_id' => $application->id,
                        'type' => 'application_submitted',
                        'title' => 'Pengajuan Baru (Lunas)',
                        'message' => "Permohonan {$application->registration_number} telah menyelesaikan pembayaran dan siap diverifikasi.",
                    ]);
                }
            }

            AuditLog::log('payment_paid', 'payment', $lockedPayment->id, $lockedPayment->user_id, [
                'order_id' => $lockedPayment->external_id,
                'channel' => $lockedPayment->payment_channel,
                'amount' => $lockedPayment->amount,
            ]);

            return $lockedPayment->fresh() ?? $lockedPayment;
        });
    }
}
