<?php

use App\Models\Application;
use App\Models\Notification;
use App\Models\Role;
use App\Models\Service;
use App\Models\User;
use App\Services\Application\ApplicationService;
use Database\Seeders\RoleSeeder;
use Database\Seeders\ServiceSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->seed([RoleSeeder::class, ServiceSeeder::class]);
});

test('citizen can view their applications index page with pagination', function () {
    $role = Role::where('code', 'masyarakat')->firstOrFail();
    $citizen = User::create([
        'role_id' => $role->id,
        'name' => 'Warga Uji',
        'email' => 'warga.uji@sipesat.test',
        'is_active' => true,
    ]);

    $service = Service::firstOrFail();

    Application::create([
        'registration_number' => 'SKCK-TEST-001',
        'user_id' => $citizen->id,
        'service_id' => $service->id,
        'status' => Application::STATUS_PENDING,
        'form_data' => [],
    ]);

    $response = $this->actingAs($citizen)->get('/pengajuan');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('applications/index')
        ->has('applications.data', 1)
        ->where('applications.data.0.registration_number', 'SKCK-TEST-001')
        ->has('filters')
    );
});

test('citizen can search applications by registration number', function () {
    $role = Role::where('code', 'masyarakat')->firstOrFail();
    $citizen = User::create([
        'role_id' => $role->id,
        'name' => 'Warga Uji 2',
        'email' => 'warga.uji2@sipesat.test',
        'is_active' => true,
    ]);

    $service = Service::firstOrFail();

    Application::create([
        'registration_number' => 'SKCK-MATCH-999',
        'user_id' => $citizen->id,
        'service_id' => $service->id,
        'status' => Application::STATUS_PENDING,
        'form_data' => [],
    ]);

    Application::create([
        'registration_number' => 'SKCK-OTHER-111',
        'user_id' => $citizen->id,
        'service_id' => $service->id,
        'status' => Application::STATUS_PENDING,
        'form_data' => [],
    ]);

    $response = $this->actingAs($citizen)->get('/pengajuan?search=MATCH-999');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('applications/index')
        ->has('applications.data', 1)
        ->where('applications.data.0.registration_number', 'SKCK-MATCH-999')
    );
});

test('citizen can view application detail', function () {
    $role = Role::where('code', 'masyarakat')->firstOrFail();
    $citizen = User::create([
        'role_id' => $role->id,
        'name' => 'Warga Uji 3',
        'email' => 'warga.uji3@sipesat.test',
        'is_active' => true,
    ]);

    $service = Service::firstOrFail();

    $app = Application::create([
        'registration_number' => 'SKCK-DETAIL-001',
        'user_id' => $citizen->id,
        'service_id' => $service->id,
        'status' => Application::STATUS_PENDING,
        'form_data' => ['keperluan' => 'Melamar Pekerjaan'],
    ]);

    $response = $this->actingAs($citizen)->get("/pengajuan/{$app->id}");

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('applications/show')
        ->where('application.registration_number', 'SKCK-DETAIL-001')
    );
});

test('staff and admin receive notification when citizen submits application', function () {
    $citizen = User::create([
        'role_id' => Role::where('code', 'masyarakat')->firstOrFail()->id,
        'name' => 'Warga Submit',
        'email' => 'warga.submit@sipesat.test',
    ]);
    $staff = User::create([
        'role_id' => Role::where('code', 'petugas')->firstOrFail()->id,
        'name' => 'Petugas Uji',
        'email' => 'petugas.uji@sipesat.test',
    ]);
    $admin = User::create([
        'role_id' => Role::where('code', 'admin')->firstOrFail()->id,
        'name' => 'Admin Uji',
        'email' => 'admin.uji@sipesat.test',
    ]);

    $application = Application::create([
        'registration_number' => 'SKCK-SUBMIT-001',
        'user_id' => $citizen->id,
        'service_id' => Service::where('fee_amount', 0)->firstOrFail()->id,
        'status' => Application::STATUS_DRAFT,
        'form_data' => [],
    ]);

    app(ApplicationService::class)->submit($application, $citizen);

    expect(Notification::where('user_id', $staff->id)->where('type', 'application_submitted')->exists())->toBeTrue()
        ->and(Notification::where('user_id', $admin->id)->where('type', 'application_submitted')->exists())->toBeTrue();
});

test('admin can view application detail via staff route', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $citizen = User::create([
        'role_id' => Role::where('code', 'masyarakat')->firstOrFail()->id,
        'name' => 'Warga Berkas',
        'email' => 'warga.berkas@sipesat.test',
    ]);
    $admin = User::create([
        'role_id' => Role::where('code', 'admin')->firstOrFail()->id,
        'name' => 'Admin Berkas',
        'email' => 'admin.berkas@sipesat.test',
    ]);

    $application = Application::create([
        'registration_number' => 'SKCK-ADMIN-001',
        'user_id' => $citizen->id,
        'service_id' => Service::firstOrFail()->id,
        'status' => Application::STATUS_PENDING,
        'form_data' => [],
    ]);

    $this->actingAs($admin)
        ->get("http://{$internalHost}/petugas/pengajuan/{$application->id}")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('staff/applications/show')
            ->where('application.registration_number', 'SKCK-ADMIN-001')
        );
});

test('citizen can cancel pending application', function () {
    $citizen = User::create([
        'role_id' => Role::where('code', 'masyarakat')->firstOrFail()->id,
        'name' => 'Warga Batal',
        'email' => 'warga.batal@sipesat.test',
        'account_status' => 'active',
    ]);

    $application = Application::create([
        'registration_number' => 'SKCK-CANCEL-001',
        'user_id' => $citizen->id,
        'service_id' => Service::firstOrFail()->id,
        'status' => Application::STATUS_PENDING,
        'form_data' => [],
    ]);

    $this->actingAs($citizen)
        ->post("/pengajuan/{$application->id}/batalkan")
        ->assertRedirect('/pengajuan');

    expect(Application::find($application->id))->toBeNull();
});

test('suspended user is logged out and blocked by role middleware', function () {
    $citizen = User::create([
        'role_id' => Role::where('code', 'masyarakat')->firstOrFail()->id,
        'name' => 'Warga Suspended',
        'email' => 'warga.suspended@sipesat.test',
        'account_status' => 'suspended',
    ]);

    $this->actingAs($citizen)
        ->get('/dashboard')
        ->assertRedirect('/login');

    $this->assertGuest();
});

test('admin can manage dynamic form fields', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $admin = User::create([
        'role_id' => Role::where('code', 'admin')->firstOrFail()->id,
        'name' => 'Admin Form',
        'email' => 'admin.form@sipesat.test',
        'account_status' => 'active',
    ]);

    $service = Service::firstOrFail();

    $this->actingAs($admin)
        ->post("http://{$internalHost}/admin/layanan/{$service->id}/form-fields", [
            'label' => 'Catatan Khusus Pemohon',
            'field_type' => 'text',
            'is_required' => true,
            'sort_order' => 10,
        ])
        ->assertRedirect();

    expect($service->formFields()->where('field_key', 'catatan_khusus_pemohon')->exists())->toBeTrue();
});

test('staff can scan barcode to directly open application details', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $staff = User::create([
        'role_id' => Role::where('code', 'petugas')->firstOrFail()->id,
        'name' => 'Petugas Scan',
        'email' => 'petugas.scan@sipesat.test',
        'account_status' => 'active',
    ]);

    $citizen = User::create([
        'role_id' => Role::where('code', 'masyarakat')->firstOrFail()->id,
        'name' => 'Warga Barcode',
        'email' => 'warga.barcode@sipesat.test',
        'account_status' => 'active',
    ]);

    $application = Application::create([
        'registration_number' => 'SKCK-SCAN-999',
        'user_id' => $citizen->id,
        'service_id' => Service::firstOrFail()->id,
        'status' => Application::STATUS_READY,
        'form_data' => [],
    ]);

    $this->actingAs($staff)
        ->get("http://{$internalHost}/petugas/pengajuan/scan/SKCK-SCAN-999")
        ->assertRedirect("http://{$internalHost}/petugas/pengajuan/{$application->id}");
});

test('admin and staff can manage ready documents and handover proofs on pickups page', function () {
    Storage::fake('private');

    $citizen = User::create([
        'role_id' => Role::where('code', Role::MASYARAKAT)->firstOrFail()->id,
        'name' => 'Pemohon Ambil',
        'email' => 'pemohon.ambil@sipesat.test',
        'account_status' => 'active',
    ]);

    $admin = User::create([
        'role_id' => Role::where('code', Role::ADMIN)->firstOrFail()->id,
        'name' => 'Admin Ambil',
        'email' => 'admin.ambil@sipesat.test',
        'account_status' => 'active',
    ]);

    $application = Application::create([
        'registration_number' => 'SPS-PICK-001',
        'user_id' => $citizen->id,
        'service_id' => Service::firstOrFail()->id,
        'status' => Application::STATUS_PROCESSING,
        'form_data' => ['keperluan' => 'Melamar Kerja'],
        'submitted_at' => now(),
    ]);

    $internalHost = 'localhost:'.config('app.internal_port');

    $this->actingAs($admin)
        ->post("http://{$internalHost}/petugas/pengajuan/{$application->id}/siap-ambil", [
            'public_note' => 'Silakan ambil di loket.',
            'ready_document' => UploadedFile::fake()->create('draft-skck.pdf', 120, 'application/pdf'),
        ])
        ->assertRedirect();

    $application->refresh();
    expect($application->status)->toBe(Application::STATUS_READY)
        ->and($application->ready_document_path)->not->toBeNull();

    $this->actingAs($admin)
        ->get("http://{$internalHost}/petugas/pengambilan")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('staff/pickups/index')
            ->where('counts.ready', 1)
            ->has('applications.data', 1));

    $this->actingAs($admin)
        ->get("http://{$internalHost}/petugas/pengajuan/{$application->id}/dokumen-siap")
        ->assertOk();

    $this->actingAs($citizen)
        ->get("http://localhost/pengajuan/{$application->id}/dokumen-siap")
        ->assertOk();

    $this->actingAs($admin)
        ->post("http://{$internalHost}/petugas/pengajuan/{$application->id}/serahkan", [
            'verification_note' => 'Diterima langsung oleh pemohon.',
            'handover_proof' => UploadedFile::fake()->image('bukti-serah-terima.jpg'),
        ])
        ->assertRedirect();

    $application->refresh()->load('pickupRecord');
    expect($application->status)->toBe(Application::STATUS_PICKED_UP)
        ->and($application->pickupRecord?->handover_proof_path)->not->toBeNull();

    $this->actingAs($admin)
        ->get("http://{$internalHost}/petugas/pengajuan/{$application->id}/bukti-penyerahan")
        ->assertOk();
});
