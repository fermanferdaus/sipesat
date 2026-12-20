<?php

use App\Models\Application;
use App\Models\Payment;
use App\Models\Role;
use App\Models\Service;
use App\Models\User;
use App\Services\Application\ApplicationService;
use Database\Seeders\RoleSeeder;
use Database\Seeders\ServiceSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed([RoleSeeder::class, ServiceSeeder::class]);

    config()->set('services.xendit', [
        'secret_key' => 'xnd_development_test_secret_key',
        'webhook_token' => 'test_xendit_webhook_token',
        'is_sandbox' => true,
        'base_url' => 'https://api.xendit.co',
    ]);
});

function makeVerifiedApplicant(): User
{
    $role = Role::where('code', Role::MASYARAKAT)->firstOrFail();
    $user = User::create([
        'role_id' => $role->id,
        'name' => 'Pemohon Xendit',
        'email' => 'pemohon.xendit@sipesat.test',
        'account_status' => 'active',
    ]);

    $user->profile()->create([
        'full_name' => 'Pemohon Xendit',
        'nik_ciphertext' => encrypt('1812011508950009'),
        'nik_hmac' => hash_hmac('sha256', '1812011508950009', (string) config('sipesat.nik_hmac_key')),
        'birth_place' => 'Panaragan',
        'birth_date' => '1995-08-15',
        'gender' => 'male',
        'address_ciphertext' => encrypt('Jl. Poros'),
        'phone_ciphertext' => encrypt('081234567890'),
    ]);

    return $user;
}

test('paid service redirects to dedicated payment page and enters awaiting_payment', function () {
    Storage::fake('private');
    Http::fake();

    $applicant = makeVerifiedApplicant();
    $service = Service::where('code', 'skck')->with('requirements')->firstOrFail();
    expect($service->fee_amount)->toBe(30000);

    $documents = [];
    foreach ($service->requirements->where('is_online_upload', true)->where('is_required', true) as $req) {
        $documents[$req->id] = str_contains((string) $req->allowed_file_types, 'pdf')
            ? UploadedFile::fake()->create("{$req->id}.pdf", 100, 'application/pdf')
            : UploadedFile::fake()->image("{$req->id}.jpg");
    }

    $response = $this->actingAs($applicant)->post('/pengajuan', [
        'service_code' => 'skck',
        'form_data' => [
            'keperluan' => 'Melamar Pekerjaan BUMN / Swasta',
            'instansi_tujuan' => 'PT Uji Coba',
            'riwayat_pidana' => 'Tidak Pernah',
            'nomor_bpjs' => '0001234567890',
        ],
        'documents' => $documents,
    ]);

    $application = Application::where('user_id', $applicant->id)->firstOrFail();
    $response->assertRedirect(route('applications.payment', $application));

    expect($application->status)->toBe(Application::STATUS_AWAITING_PAYMENT)
        ->and(Payment::where('application_id', $application->id)->count())->toBe(0);

    Http::assertNothingSent();

    $this->actingAs($applicant)
        ->get(route('applications.payment', $application))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('applications/payment')
            ->where('application.id', $application->id)
            ->has('channels'));
});

test('applicant can create native QRIS and Virtual Account payment requests on dedicated payment page', function () {
    Http::fake([
        'https://api.xendit.co/v3/payment_requests' => Http::sequence()
            ->push([
                'payment_request_id' => 'pr_qris_123',
                'reference_id' => 'SPS-PAY-TEST-QRIS',
                'status' => 'REQUIRES_ACTION',
                'request_amount' => 30000,
                'channel_code' => 'QRIS',
                'actions' => [
                    [
                        'type' => 'PRESENT_TO_CUSTOMER',
                        'descriptor' => 'QR_STRING',
                        'value' => '00020101021226680016ID.CO.XENDIT.WWW',
                    ],
                ],
            ], 201)
            ->push([
                'payment_request_id' => 'pr_bca_456',
                'reference_id' => 'SPS-PAY-TEST-BCA',
                'status' => 'REQUIRES_ACTION',
                'request_amount' => 30000,
                'channel_code' => 'BCA_VIRTUAL_ACCOUNT',
                'actions' => [
                    [
                        'type' => 'PRESENT_TO_CUSTOMER',
                        'descriptor' => 'VIRTUAL_ACCOUNT_NUMBER',
                        'value' => '7007012345678901',
                    ],
                ],
            ], 201),
    ]);

    $applicant = makeVerifiedApplicant();
    $service = Service::where('code', 'skck')->firstOrFail();
    $application = Application::create([
        'registration_number' => 'SPS-V3-0001',
        'user_id' => $applicant->id,
        'service_id' => $service->id,
        'status' => Application::STATUS_AWAITING_PAYMENT,
        'form_data' => ['keperluan' => 'Tes'],
        'submitted_at' => now(),
    ]);

    $this->actingAs($applicant)
        ->post(route('applications.pay', $application), [
            'channel_code' => 'QRIS',
        ])
        ->assertRedirect();

    $qrisPayment = Payment::where('application_id', $application->id)->latest('id')->firstOrFail();
    expect($qrisPayment->payment_request_id)->toBe('pr_qris_123')
        ->and($qrisPayment->payment_method)->toBe('QRIS')
        ->and($qrisPayment->payment_channel)->toBe('QRIS')
        ->and($qrisPayment->action_type)->toBe('QR_STRING')
        ->and($qrisPayment->payment_code)->toBe('00020101021226680016ID.CO.XENDIT.WWW');

    $this->actingAs($applicant)
        ->post(route('applications.pay', $application), [
            'channel_code' => 'BCA_VIRTUAL_ACCOUNT',
        ])
        ->assertRedirect();

    $vaPayment = Payment::where('application_id', $application->id)->latest('id')->firstOrFail();
    expect($vaPayment->payment_request_id)->toBe('pr_bca_456')
        ->and($vaPayment->payment_method)->toBe('VIRTUAL_ACCOUNT')
        ->and($vaPayment->payment_channel)->toBe('BCA_VIRTUAL_ACCOUNT')
        ->and($vaPayment->action_type)->toBe('VIRTUAL_ACCOUNT_NUMBER')
        ->and($vaPayment->payment_code)->toBe('7007012345678901');

    Http::assertSent(function ($request) {
        return $request->url() === 'https://api.xendit.co/v3/payment_requests'
            && $request->hasHeader('api-version', '2024-11-11')
            && $request->data()['request_amount'] === 30000;
    });
});

test('free service skips xendit and enters pending_verification directly', function () {
    Storage::fake('private');
    Http::fake();

    $applicant = makeVerifiedApplicant();
    $service = Service::where('code', 'sktlk')->with('requirements')->firstOrFail();
    expect($service->fee_amount)->toBe(0);

    $documents = [];
    foreach ($service->requirements->where('is_online_upload', true)->where('is_required', true) as $req) {
        $documents[$req->id] = str_contains((string) $req->allowed_file_types, 'pdf')
            ? UploadedFile::fake()->create("{$req->id}.pdf", 100, 'application/pdf')
            : UploadedFile::fake()->image("{$req->id}.jpg");
    }

    $this->actingAs($applicant)->post('/pengajuan', [
        'service_code' => 'sktlk',
        'form_data' => [
            'jenis_barang_hilang' => 'KTP',
            'rincian_dokumen' => '1812011508950009',
            'tempat_kejadian' => 'Pasar',
            'waktu_kejadian' => 'Pagi',
            'kronologi_singkat' => 'Jatuh di jalan',
        ],
        'documents' => $documents,
    ])->assertRedirect();

    $application = Application::where('user_id', $applicant->id)->firstOrFail();
    expect($application->status)->toBe(Application::STATUS_PENDING)
        ->and(Payment::where('application_id', $application->id)->count())->toBe(0);

    Http::assertNothingSent();
});

test('xendit v3 webhook verifies token and transitions application to pending_verification idempotently without charging again on revision', function () {
    $applicant = makeVerifiedApplicant();
    $staffRole = Role::where('code', Role::PETUGAS)->firstOrFail();
    $staff = User::create([
        'role_id' => $staffRole->id,
        'name' => 'Petugas Xendit',
        'email' => 'petugas.xendit@sipesat.test',
        'account_status' => 'active',
    ]);

    $service = Service::where('code', 'skck')->firstOrFail();
    $application = Application::create([
        'registration_number' => 'SPS-XND-0001',
        'user_id' => $applicant->id,
        'service_id' => $service->id,
        'status' => Application::STATUS_AWAITING_PAYMENT,
        'form_data' => ['keperluan' => 'Tes'],
        'submitted_at' => now(),
    ]);

    $payment = Payment::create([
        'application_id' => $application->id,
        'user_id' => $applicant->id,
        'external_id' => 'SPS-PAY-SPS-XND-0001-1234',
        'payment_request_id' => 'pr_xendit_001',
        'amount' => 30000,
        'status' => Payment::STATUS_PENDING,
        'payment_method' => 'QRIS',
        'payment_channel' => 'QRIS',
    ]);

    $this->postJson('/api/v1/webhooks/xendit/payment', [
        'event' => 'payment.capture',
        'data' => [
            'payment_request_id' => 'pr_xendit_001',
            'reference_id' => $payment->external_id,
            'status' => 'SUCCEEDED',
        ],
    ], ['x-callback-token' => 'wrong-token'])->assertUnauthorized();

    $payload = [
        'event' => 'payment.capture',
        'data' => [
            'payment_request_id' => 'pr_xendit_001',
            'reference_id' => $payment->external_id,
            'status' => 'SUCCEEDED',
            'channel_code' => 'QRIS',
            'updated' => now()->toIso8601String(),
        ],
    ];

    $this->postJson('/api/v1/webhooks/xendit/payment', $payload, [
        'x-callback-token' => 'test_xendit_webhook_token',
    ])->assertOk();

    $this->postJson('/api/v1/webhooks/xendit/payment', $payload, [
        'x-callback-token' => 'test_xendit_webhook_token',
    ])->assertOk();

    $application->refresh();
    $payment->refresh();

    expect($payment->status)->toBe(Payment::STATUS_PAID)
        ->and($payment->payment_method)->toBe('QRIS')
        ->and($payment->payment_channel)->toBe('QRIS')
        ->and($application->status)->toBe(Application::STATUS_PENDING);

    $appService = app(ApplicationService::class);
    $appService->transitionStatus($application, Application::STATUS_NEEDS_CORRECTION, $staff, 'Perbaiki berkas.');
    $appService->resubmit($application->fresh(), $applicant);

    expect($application->fresh()->status)->toBe(Application::STATUS_PENDING)
        ->and(Payment::where('application_id', $application->id)->count())->toBe(1);
});

test('applicant can manually sync v3 payment status and admin can update service fee_amount', function () {
    Http::fake([
        'https://api.xendit.co/v3/payment_requests/pr_sync_001' => Http::response([
            'payment_request_id' => 'pr_sync_001',
            'reference_id' => 'SPS-PAY-SYNC-001',
            'status' => 'SUCCEEDED',
            'channel_code' => 'QRIS',
            'updated' => now()->toIso8601String(),
        ], 200),
    ]);

    $applicant = makeVerifiedApplicant();
    $service = Service::where('code', 'skck')->firstOrFail();
    $application = Application::create([
        'registration_number' => 'SPS-SYNC-0001',
        'user_id' => $applicant->id,
        'service_id' => $service->id,
        'status' => Application::STATUS_AWAITING_PAYMENT,
        'form_data' => ['keperluan' => 'Tes'],
        'submitted_at' => now(),
    ]);

    Payment::create([
        'application_id' => $application->id,
        'user_id' => $applicant->id,
        'external_id' => 'SPS-PAY-SYNC-001',
        'payment_request_id' => 'pr_sync_001',
        'amount' => 30000,
        'status' => Payment::STATUS_PENDING,
        'payment_method' => 'QRIS',
        'payment_channel' => 'QRIS',
    ]);

    $this->actingAs($applicant)
        ->post("/pengajuan/{$application->id}/cek-pembayaran")
        ->assertRedirect(route('applications.show', $application));

    expect($application->fresh()->status)->toBe(Application::STATUS_PENDING);

    $adminRole = Role::where('code', Role::ADMIN)->firstOrFail();
    $admin = User::create([
        'role_id' => $adminRole->id,
        'name' => 'Admin Fee',
        'email' => 'admin.fee@sipesat.test',
        'account_status' => 'active',
    ]);

    $internalHost = 'localhost:'.config('app.internal_port');
    $sktlk = Service::where('code', 'sktlk')->firstOrFail();

    $this->actingAs($admin)
        ->put("http://{$internalHost}/admin/layanan/{$sktlk->id}", [
            'code' => $sktlk->code,
            'name' => $sktlk->name,
            'unit' => $sktlk->unit,
            'description' => $sktlk->description,
            'publication_status' => $sktlk->publication_status,
            'fee_amount' => 15000,
        ])
        ->assertRedirect("http://{$internalHost}/admin/layanan");

    expect($sktlk->fresh()->fee_amount)->toBe(15000);
});
