<?php

use App\Config\AppConfig;
use App\Models\Application;
use App\Models\ApplicationDocument;
use App\Models\Notification;
use App\Models\PickupRecord;
use App\Models\Role;
use App\Models\Service;
use App\Models\ServiceFormField;
use App\Models\ServiceRequirement;
use App\Models\SiteSetting;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\RoleSeeder;
use Database\Seeders\ServiceSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->seed([RoleSeeder::class, ServiceSeeder::class]);
});

test('unauthenticated web request redirects to appropriate login page instead of returning 401 json', function () {
    $internalHost = 'localhost:'.config('app.internal_port');

    $this->get('/dashboard')->assertRedirect(route('login'));

    $this->get("http://{$internalHost}/admin/dashboard")
        ->assertRedirect("http://{$internalHost}/login");
});

test('unauthenticated json request returns 401 json envelope', function () {
    $this->getJson('/dashboard')
        ->assertUnauthorized()
        ->assertJson([
            'success' => false,
            'data' => null,
            'errors' => null,
        ]);
});

test('citizen can resubmit needs_correction application with updated form_data and replacement document', function () {
    Storage::fake('private');

    $citizen = User::create([
        'role_id' => Role::where('code', 'masyarakat')->firstOrFail()->id,
        'name' => 'Warga Revisi',
        'email' => 'revisi@sipesat.test',
        'account_status' => 'active',
    ]);

    $citizen->profile()->create([
        'full_name' => 'Warga Revisi',
        'nik_ciphertext' => encrypt('1812012345678901'),
        'birth_place' => 'Panaragan',
        'birth_date' => '1992-05-10',
        'gender' => 'male',
        'phone_ciphertext' => encrypt('081234567890'),
        'address_ciphertext' => encrypt('Tulang Bawang Barat'),
    ]);

    $service = Service::where('code', 'skck')->firstOrFail();
    $requirement = $service->requirements()->where('is_online_upload', true)->firstOrFail();

    $application = Application::create([
        'registration_number' => 'SPS-REVISI-001',
        'user_id' => $citizen->id,
        'service_id' => $service->id,
        'status' => Application::STATUS_NEEDS_CORRECTION,
        'form_data' => ['instansi_tujuan' => 'PT Lama'],
    ]);

    $newFile = UploadedFile::fake()->create('ktp-revisi.pdf', 120, 'application/pdf');

    $this->actingAs($citizen)
        ->post("/pengajuan/{$application->id}/kirim-ulang", [
            'form_data' => ['instansi_tujuan' => 'PT Baru Maju'],
            'documents' => [$requirement->id => $newFile],
        ])
        ->assertRedirect("/pengajuan/{$application->id}");

    $application->refresh();

    expect($application->status)->toBe(Application::STATUS_PENDING)
        ->and($application->form_data['instansi_tujuan'])->toBe('PT Baru Maju')
        ->and($application->documents()->where('requirement_id', $requirement->id)->exists())->toBeTrue();
});

test('required checkbox form field rejects unchecked value', function () {
    Storage::fake('private');

    $citizen = User::create([
        'role_id' => Role::where('code', 'masyarakat')->firstOrFail()->id,
        'name' => 'Warga Checkbox',
        'email' => 'checkbox@sipesat.test',
        'account_status' => 'active',
    ]);

    $citizen->profile()->create([
        'full_name' => 'Warga Checkbox',
        'nik_ciphertext' => encrypt('1812012345678902'),
        'birth_place' => 'Panaragan',
        'birth_date' => '1990-01-01',
        'gender' => 'male',
        'phone_ciphertext' => encrypt('081234567891'),
        'address_ciphertext' => encrypt('Tulang Bawang Barat'),
    ]);

    $service = Service::create([
        'code' => 'uji-checkbox',
        'name' => 'Layanan Uji Checkbox',
        'description' => 'Uji validasi checkbox',
        'publication_status' => 'active',
    ]);

    ServiceFormField::create([
        'service_id' => $service->id,
        'field_key' => 'persetujuan_khusus',
        'label' => 'Persetujuan Khusus',
        'field_type' => 'checkbox',
        'is_required' => true,
        'sort_order' => 1,
    ]);

    $this->actingAs($citizen)
        ->post('/pengajuan', [
            'service_code' => $service->code,
            'form_data' => ['persetujuan_khusus' => '0'],
        ])
        ->assertSessionHasErrors('form_data.persetujuan_khusus');

    expect(Application::where('service_id', $service->id)->count())->toBe(0);
});

test('requirement specific max upload size above default global limit is honored', function () {
    Storage::fake('private');

    $citizen = User::create([
        'role_id' => Role::where('code', 'masyarakat')->firstOrFail()->id,
        'name' => 'Warga Large File',
        'email' => 'largefile@sipesat.test',
        'account_status' => 'active',
    ]);

    $citizen->profile()->create([
        'full_name' => 'Warga Large File',
        'nik_ciphertext' => encrypt('1812012345678903'),
        'birth_place' => 'Panaragan',
        'birth_date' => '1990-01-01',
        'gender' => 'male',
        'phone_ciphertext' => encrypt('081234567892'),
        'address_ciphertext' => encrypt('Tulang Bawang Barat'),
    ]);

    $service = Service::create([
        'code' => 'uji-besar',
        'name' => 'Layanan Berkas Besar',
        'description' => 'Uji ukuran berkas besar',
        'publication_status' => 'active',
    ]);

    $requirement = ServiceRequirement::create([
        'service_id' => $service->id,
        'label' => 'Proposal Besar',
        'requirement_type' => 'document',
        'is_required' => true,
        'is_online_upload' => true,
        'allowed_file_types' => '.pdf',
        'max_file_size_kb' => 10240,
        'sort_order' => 1,
    ]);

    $largePdf = UploadedFile::fake()->create('proposal.pdf', 7000, 'application/pdf');

    $this->actingAs($citizen)
        ->post('/pengajuan', [
            'service_code' => $service->code,
            'documents' => [$requirement->id => $largePdf],
        ])
        ->assertRedirect();

    expect(Application::where('service_id', $service->id)->exists())->toBeTrue();
});

test('admin cannot demote or deactivate their own account and invalid role fails validation', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $admin = User::create([
        'role_id' => Role::where('code', 'admin')->firstOrFail()->id,
        'name' => 'Admin Utama',
        'email' => 'admin.utama@sipesat.test',
        'account_status' => 'active',
    ]);

    $this->actingAs($admin)
        ->from("http://{$internalHost}/admin/pengguna/{$admin->id}/edit")
        ->put("http://{$internalHost}/admin/pengguna/{$admin->id}", [
            'name' => 'Admin Utama',
            'role' => 'peran_tidak_valid',
            'account_status' => 'active',
        ])
        ->assertSessionHasErrors('role');

    $this->actingAs($admin)
        ->from("http://{$internalHost}/admin/pengguna/{$admin->id}/edit")
        ->put("http://{$internalHost}/admin/pengguna/{$admin->id}", [
            'name' => 'Admin Utama',
            'role' => 'petugas',
            'account_status' => 'active',
        ])
        ->assertSessionHas('flash.type', 'error');

    expect($admin->fresh()->isAdmin())->toBeTrue();
});

test('admin settings validates inputs and configures upload limits', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $admin = User::create([
        'role_id' => Role::where('code', 'admin')->firstOrFail()->id,
        'name' => 'Admin Setting',
        'email' => 'admin.setting@sipesat.test',
        'account_status' => 'active',
    ]);

    $this->actingAs($admin)
        ->put("http://{$internalHost}/admin/pengaturan", [
            'site_name' => '',
            'contact_email' => 'bukan-email',
            'max_upload_size_mb' => 999,
        ])
        ->assertSessionHasErrors(['site_name', 'contact_email', 'max_upload_size_mb']);

    $this->actingAs($admin)
        ->put("http://{$internalHost}/admin/pengaturan", [
            'site_name' => 'SIPESAT TUBABA',
            'contact_email' => 'layanan@polres.test',
            'max_upload_size_mb' => 8,
            'allowed_file_types' => '.pdf,.png',
        ])
        ->assertRedirect();

    expect(SiteSetting::getValue('site_name'))->toBe('SIPESAT TUBABA')
        ->and(AppConfig::getMaxUploadSizeKb())->toBe(8192)
        ->and(AppConfig::getAllowedFileTypes())->toBe(['pdf', 'png']);
});

test('admin report endpoint handles malformed date query safely', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $admin = User::create([
        'role_id' => Role::where('code', 'admin')->firstOrFail()->id,
        'name' => 'Admin Filter Tanggal',
        'email' => 'admin.tanggal@sipesat.test',
        'account_status' => 'active',
    ]);

    $this->actingAs($admin)
        ->get("http://{$internalHost}/admin/laporan?from=bukan-tanggal&to=invalid-date")
        ->assertOk();
});

test('admin cannot add duplicate form_key or select field without options', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $admin = User::create([
        'role_id' => Role::where('code', 'admin')->firstOrFail()->id,
        'name' => 'Admin Field',
        'email' => 'admin.field@sipesat.test',
        'account_status' => 'active',
    ]);

    $service = Service::where('code', 'skck')->firstOrFail();

    $this->actingAs($admin)
        ->post("http://{$internalHost}/admin/layanan/{$service->id}/form-fields", [
            'field_key' => 'instansi_tujuan',
            'label' => 'Instansi Tujuan Duplikat',
            'field_type' => 'text',
            'is_required' => true,
            'sort_order' => 99,
        ])
        ->assertSessionHasErrors('field_key');

    $this->actingAs($admin)
        ->post("http://{$internalHost}/admin/layanan/{$service->id}/form-fields", [
            'label' => 'Pilihan Kosong',
            'field_type' => 'select',
            'options' => '',
            'is_required' => true,
            'sort_order' => 99,
        ])
        ->assertSessionHasErrors('options');
});

test('bootstrap command seeds initial admin from config even when roles already exist', function () {
    config()->set('sipesat.admin_seed', [
        'name' => 'Admin Prod',
        'email' => 'admin@sipesat.os-tech.online',
        'password' => '@Namaku123_',
    ]);

    $this->artisan('app:bootstrap-data')->assertSuccessful();

    $admin = User::where('email', 'admin@sipesat.os-tech.online')->first();

    expect($admin)->not->toBeNull()
        ->and($admin?->name)->toBe('Admin Prod')
        ->and($admin?->isAdmin())->toBeTrue()
        ->and(Hash::check('@Namaku123_', (string) $admin?->password))->toBeTrue();
});

test('admin user, requirement, and form field create and edit pages render separately and redirect on save', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $admin = User::create([
        'role_id' => Role::where('code', Role::ADMIN)->firstOrFail()->id,
        'name' => 'Admin Pages',
        'email' => 'admin.pages@sipesat.test',
        'account_status' => 'active',
    ]);

    $service = Service::where('code', 'skck')->firstOrFail();
    $requirement = $service->requirements()->firstOrFail();
    $formField = $service->formFields()->firstOrFail();

    $this->actingAs($admin)
        ->get("http://{$internalHost}/admin/pengguna/create")
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/users/create'));

    $this->actingAs($admin)
        ->get("http://{$internalHost}/admin/layanan/{$service->id}/persyaratan/create")
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/requirements/create'));

    $this->actingAs($admin)
        ->get("http://{$internalHost}/admin/persyaratan/{$requirement->id}/edit")
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/requirements/edit'));

    $this->actingAs($admin)
        ->get("http://{$internalHost}/admin/layanan/{$service->id}/form-fields/create")
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/form-fields/create'));

    $this->actingAs($admin)
        ->get("http://{$internalHost}/admin/form-fields/{$formField->id}/edit")
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/form-fields/edit'));

    $this->actingAs($admin)
        ->post("http://{$internalHost}/admin/layanan/{$service->id}/persyaratan", [
            'label' => 'Fotokopi Akta Kelahiran',
            'requirement_type' => 'document',
            'is_required' => true,
            'is_online_upload' => true,
            'is_physical_document' => false,
            'allowed_file_types' => '.pdf,.jpg,.jpeg,.png',
            'max_file_size_kb' => 2048,
            'sort_order' => 10,
        ])
        ->assertRedirect("http://{$internalHost}/admin/layanan/{$service->id}/persyaratan");

    $this->actingAs($admin)
        ->post("http://{$internalHost}/admin/layanan/{$service->id}/form-fields", [
            'field_key' => 'alamat_kantor_baru',
            'label' => 'Alamat Kantor Baru',
            'field_type' => 'text',
            'is_required' => false,
            'sort_order' => 11,
        ])
        ->assertRedirect("http://{$internalHost}/admin/layanan/{$service->id}/persyaratan");
});

test('admin can delete petugas and pemohon accounts cleanly while self and admin accounts stay protected', function () {
    Storage::fake('public');
    Storage::fake('private');

    $internalHost = 'localhost:'.config('app.internal_port');
    $admin = User::create([
        'role_id' => Role::where('code', Role::ADMIN)->firstOrFail()->id,
        'name' => 'Admin Utama',
        'email' => 'admin.utama@sipesat.test',
        'account_status' => 'active',
    ]);
    $otherAdmin = User::create([
        'role_id' => Role::where('code', Role::ADMIN)->firstOrFail()->id,
        'name' => 'Admin Lain',
        'email' => 'admin.lain@sipesat.test',
        'account_status' => 'active',
    ]);
    $petugas = User::create([
        'role_id' => Role::where('code', Role::PETUGAS)->firstOrFail()->id,
        'name' => 'Petugas Hapus',
        'email' => 'petugas.hapus@sipesat.test',
        'account_status' => 'active',
    ]);
    $pemohon = User::create([
        'role_id' => Role::where('code', Role::MASYARAKAT)->firstOrFail()->id,
        'name' => 'Pemohon Hapus',
        'email' => 'pemohon.hapus@sipesat.test',
        'account_status' => 'active',
        'profile_photo_path' => 'profile-photos/hapus.jpg',
    ]);

    Storage::disk('public')->put('profile-photos/hapus.jpg', 'photo');
    Storage::disk('private')->put('documents/hapus.pdf', 'pdf');

    $pemohon->oauthAccounts()->create([
        'provider' => 'google',
        'provider_subject' => 'google-sub-hapus',
    ]);

    $service = Service::where('code', 'skck')->firstOrFail();
    $application = Application::create([
        'registration_number' => 'SPS-TEST-HAPUS1',
        'user_id' => $pemohon->id,
        'service_id' => $service->id,
        'status' => Application::STATUS_PICKED_UP,
        'form_data' => ['keperluan' => 'Tes'],
        'submitted_at' => now(),
    ]);
    $application->documents()->create([
        'original_filename' => 'ktp.pdf',
        'storage_path' => 'documents/hapus.pdf',
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'uploaded_at' => now(),
    ]);
    $application->statusHistories()->create([
        'from_status' => Application::STATUS_READY,
        'to_status' => Application::STATUS_PICKED_UP,
        'actor_user_id' => $petugas->id,
    ]);
    PickupRecord::create([
        'application_id' => $application->id,
        'handed_over_by' => $petugas->id,
        'picked_up_at' => now(),
    ]);

    $this->actingAs($admin)
        ->delete("http://{$internalHost}/admin/pengguna/{$petugas->id}")
        ->assertRedirect("http://{$internalHost}/admin/pengguna");

    expect(User::find($petugas->id))->toBeNull()
        ->and(PickupRecord::where('application_id', $application->id)->first()?->handed_over_by)->toBeNull();

    $this->actingAs($admin)
        ->delete("http://{$internalHost}/admin/pengguna/{$pemohon->id}")
        ->assertRedirect("http://{$internalHost}/admin/pengguna");

    expect(User::find($pemohon->id))->toBeNull()
        ->and(Application::find($application->id))->toBeNull();
    Storage::disk('public')->assertMissing('profile-photos/hapus.jpg');
    Storage::disk('private')->assertMissing('documents/hapus.pdf');

    $this->actingAs($admin)
        ->delete("http://{$internalHost}/admin/pengguna/{$admin->id}")
        ->assertSessionHas('flash.type', 'error');

    $this->actingAs($admin)
        ->delete("http://{$internalHost}/admin/pengguna/{$otherAdmin->id}")
        ->assertSessionHas('flash.type', 'error');

    expect(User::find($admin->id))->not->toBeNull()
        ->and(User::find($otherAdmin->id))->not->toBeNull();
});

test('form validation messages use clear Indonesian translations instead of raw keys or English text', function () {
    $pemohon = User::create([
        'role_id' => Role::where('code', Role::MASYARAKAT)->firstOrFail()->id,
        'name' => 'Pemohon Validasi',
        'email' => 'validasi.pemohon@sipesat.test',
        'account_status' => 'active',
    ]);

    $response = $this->actingAs($pemohon)
        ->from('/profil')
        ->patch('/profil', [
            'full_name' => '',
            'nik' => '1111111111111',
            'birth_place' => 'Panaragan',
            'birth_date' => now()->addDay()->toDateString(),
            'gender' => 'invalid',
            'address' => 'Jl. Poros',
            'phone' => 'abc###',
        ]);

    $response->assertRedirect('/profil')
        ->assertSessionHasErrors([
            'full_name' => 'Nama lengkap wajib diisi.',
            'nik' => 'NIK harus terdiri dari 16 digit angka.',
            'birth_date' => 'Tanggal lahir harus sebelum hari ini.',
            'gender' => 'Pilihan jenis kelamin tidak valid.',
            'phone' => 'Nomor telepon hanya boleh berisi angka, spasi, tanda +, -, atau tanda kurung.',
        ]);

    $internalHost = 'localhost:'.config('app.internal_port');
    $admin = User::create([
        'role_id' => Role::where('code', Role::ADMIN)->firstOrFail()->id,
        'name' => 'Admin Validasi',
        'email' => 'validasi.admin@sipesat.test',
        'account_status' => 'active',
    ]);

    $adminResponse = $this->actingAs($admin)
        ->from("http://{$internalHost}/admin/pengguna/create")
        ->post("http://{$internalHost}/admin/pengguna", [
            'name' => 'Test User',
            'email' => 'bukan-email',
            'password' => '123',
            'role' => 'petugas',
        ]);

    $adminResponse->assertSessionHasErrors([
        'email' => 'Alamat email harus berupa alamat email yang valid.',
        'password' => 'Kata sandi minimal 8 karakter.',
    ]);
});

test('database seeder populates complete sample data idempotently with encrypted documents', function () {
    Storage::fake('private');

    $this->seed(DatabaseSeeder::class);
    $this->seed(DatabaseSeeder::class);

    expect(Application::count())->toBe(7)
        ->and(PickupRecord::count())->toBe(1)
        ->and(Notification::count())->toBe(7)
        ->and(User::whereHas('role', fn ($q) => $q->where('code', Role::MASYARAKAT))->count())->toBe(4);

    $doc = ApplicationDocument::firstOrFail();
    $encryptedContent = Storage::disk('private')->get($doc->storage_path);

    expect(Crypt::decryptString($encryptedContent))->toStartWith('%PDF-1.4');
});
