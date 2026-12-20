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

    config()->set('services.midtrans', [
        'server_key' => 'SB-Mid-server-test-secret-key',
        'client_key' => 'SB-Mid-client-test-key',
        'is_sandbox' => true,
        'base_url' => 'https://api.sandbox.midtrans.com',
    ]);
});

function makeVerifiedApplicant(): User
{
    $role = Role::where('code', Role::MASYARAKAT)->firstOrFail();
    $user = User::create([
        'role_id' => $role->id,
        'name' => 'Pemohon Midtrans',
        'email' => 'pemohon.midtrans@sipesat.test',
        'account_status' => 'active',
    ]);

    $user->profile()->create([
        'full_name' => 'Pemohon Midtrans',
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

test('applicant can create native QRIS, BCA VA, and Mandiri Bill charges via Midtrans Core API', function () {
    Http::fake([
        'https://api.sandbox.midtrans.com/v2/charge' => Http::sequence()
            ->push([
                'status_code' => '201',
                'status_message' => 'QRIS transaction is created',
                'transaction_id' => 'mid-tx-qris-001',
                'transaction_status' => 'pending',
                'payment_type' => 'qris',
                'qr_string' => '00020101021226620014COM.GO-JEK.WWW',
            ], 200)
            ->push([
                'status_code' => '201',
                'status_message' => 'Success, Bank Transfer transaction is created',
                'transaction_id' => 'mid-tx-bca-002',
                'transaction_status' => 'pending',
                'payment_type' => 'bank_transfer',
                'va_numbers' => [
                    ['bank' => 'bca', 'va_number' => '1234567890123456'],
                ],
            ], 200)
            ->push([
                'status_code' => '201',
                'status_message' => 'Success, Mandiri Bill transaction is created',
                'transaction_id' => 'mid-tx-mandiri-003',
                'transaction_status' => 'pending',
                'payment_type' => 'echannel',
                'biller_code' => '70012',
                'bill_key' => '998877665544',
            ], 200),
    ]);

    $applicant = makeVerifiedApplicant();
    $service = Service::where('code', 'skck')->firstOrFail();
    $application = Application::create([
        'registration_number' => 'SPS-MID-0001',
        'user_id' => $applicant->id,
        'service_id' => $service->id,
        'status' => Application::STATUS_AWAITING_PAYMENT,
        'form_data' => ['keperluan' => 'Tes'],
        'submitted_at' => now(),
    ]);

    $this->actingAs($applicant)
        ->post(route('applications.pay', $application), ['channel_code' => 'QRIS'])
        ->assertRedirect();

    $qrisPayment = Payment::where('application_id', $application->id)->latest('id')->firstOrFail();
    expect($qrisPayment->payment_request_id)->toBe('mid-tx-qris-001')
        ->and($qrisPayment->action_type)->toBe('QR_STRING')
        ->and($qrisPayment->payment_code)->toBe('00020101021226620014COM.GO-JEK.WWW');

    $this->actingAs($applicant)
        ->post(route('applications.pay', $application), ['channel_code' => 'BCA_VIRTUAL_ACCOUNT'])
        ->assertRedirect();

    $vaPayment = Payment::where('application_id', $application->id)->latest('id')->firstOrFail();
    expect($vaPayment->payment_request_id)->toBe('mid-tx-bca-002')
        ->and($vaPayment->action_type)->toBe('VIRTUAL_ACCOUNT_NUMBER')
        ->and($vaPayment->payment_code)->toBe('1234567890123456');

    $this->actingAs($applicant)
        ->post(route('applications.pay', $application), ['channel_code' => 'MANDIRI_VIRTUAL_ACCOUNT'])
        ->assertRedirect();

    $mandiriPayment = Payment::where('application_id', $application->id)->latest('id')->firstOrFail();
    expect($mandiriPayment->payment_request_id)->toBe('mid-tx-mandiri-003')
        ->and($mandiriPayment->action_type)->toBe('MANDIRI_BILL')
        ->and($mandiriPayment->payment_code)->toBe('70012:998877665544');
});

test('free service skips midtrans and enters pending_verification directly', function () {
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

test('midtrans webhook verifies sha512 signature and transitions application idempotently without charging again on revision', function () {
    $applicant = makeVerifiedApplicant();
    $staffRole = Role::where('code', Role::PETUGAS)->firstOrFail();
    $staff = User::create([
        'role_id' => $staffRole->id,
        'name' => 'Petugas Midtrans',
        'email' => 'petugas.midtrans@sipesat.test',
        'account_status' => 'active',
    ]);

    $service = Service::where('code', 'skck')->firstOrFail();
    $application = Application::create([
        'registration_number' => 'SPS-MID-0002',
        'user_id' => $applicant->id,
        'service_id' => $service->id,
        'status' => Application::STATUS_AWAITING_PAYMENT,
        'form_data' => ['keperluan' => 'Tes'],
        'submitted_at' => now(),
    ]);

    $payment = Payment::create([
        'application_id' => $application->id,
        'user_id' => $applicant->id,
        'external_id' => 'SPS-PAY-SPS-MID-0002-ABCD12',
        'payment_request_id' => 'mid-tx-001',
        'amount' => 30000,
        'status' => Payment::STATUS_PENDING,
        'payment_method' => 'VIRTUAL_ACCOUNT',
        'payment_channel' => 'BCA_VIRTUAL_ACCOUNT',
    ]);

    $this->postJson('/api/v1/webhooks/midtrans', [
        'order_id' => $payment->external_id,
        'status_code' => '200',
        'gross_amount' => '30000.00',
        'signature_key' => 'invalid-signature',
        'transaction_status' => 'settlement',
    ])->assertUnauthorized();

    $signature = hash('sha512', $payment->external_id.'20030000.00SB-Mid-server-test-secret-key');
    $payload = [
        'order_id' => $payment->external_id,
        'status_code' => '200',
        'gross_amount' => '30000.00',
        'signature_key' => $signature,
        'transaction_id' => 'mid-tx-001',
        'transaction_status' => 'settlement',
        'settlement_time' => now()->format('Y-m-d H:i:s'),
    ];

    $this->postJson('/api/v1/webhooks/midtrans', $payload)->assertOk();
    $this->postJson('/api/v1/webhooks/midtrans', $payload)->assertOk();

    $application->refresh();
    $payment->refresh();

    expect($payment->status)->toBe(Payment::STATUS_PAID)
        ->and($application->status)->toBe(Application::STATUS_PENDING);

    $appService = app(ApplicationService::class);
    $appService->transitionStatus($application, Application::STATUS_NEEDS_CORRECTION, $staff, 'Perbaiki berkas.');
    $appService->resubmit($application->fresh(), $applicant);

    expect($application->fresh()->status)->toBe(Application::STATUS_PENDING)
        ->and(Payment::where('application_id', $application->id)->count())->toBe(1);
});

test('applicant and staff can sync midtrans payment status and admin can view payment report', function () {
    Http::fake([
        'https://api.sandbox.midtrans.com/v2/SPS-PAY-SYNC-001/status' => Http::response([
            'status_code' => '200',
            'order_id' => 'SPS-PAY-SYNC-001',
            'transaction_id' => 'mid-tx-sync-001',
            'transaction_status' => 'settlement',
            'settlement_time' => now()->format('Y-m-d H:i:s'),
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

    $payment = Payment::create([
        'application_id' => $application->id,
        'user_id' => $applicant->id,
        'external_id' => 'SPS-PAY-SYNC-001',
        'payment_request_id' => 'mid-tx-sync-001',
        'amount' => 30000,
        'status' => Payment::STATUS_PENDING,
        'payment_method' => 'QRIS',
        'payment_channel' => 'QRIS',
    ]);

    $internalHost = 'localhost:'.config('app.internal_port');

    $adminRole = Role::where('code', Role::ADMIN)->firstOrFail();
    $admin = User::create([
        'role_id' => $adminRole->id,
        'name' => 'Admin Report',
        'email' => 'admin.rpt@sipesat.test',
        'account_status' => 'active',
    ]);

    $this->actingAs($applicant)
        ->post(route('applications.sync-payment', $application))
        ->assertRedirect(route('applications.show', $application));

    expect($payment->fresh()->status)->toBe(Payment::STATUS_PAID)
        ->and($application->fresh()->status)->toBe(Application::STATUS_PENDING);

    $this->actingAs($admin)
        ->get("http://{$internalHost}/admin/pembayaran")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/payments/index')
            ->where('summary.total_transactions', 1)
            ->where('summary.paid_count', 1)
            ->where('filters.status', 'paid')
            ->has('payments.data', 1));
});
