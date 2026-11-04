<?php

use App\Models\Role;
use App\Models\Service;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Database\Seeders\ServiceSeeder;

beforeEach(function () {
    $this->seed([RoleSeeder::class, ServiceSeeder::class]);
});

test('citizen with incomplete profile lands on dashboard first', function () {
    $role = Role::where('code', 'masyarakat')->firstOrFail();
    $citizen = User::create([
        'role_id' => $role->id,
        'name' => 'Warga Baru',
        'email' => 'warga.baru@sipesat.test',
        'is_active' => true,
    ]);

    $response = $this->actingAs($citizen)->get('/dashboard');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('dashboard/masyarakat')
        ->where('auth.user.has_complete_profile', false)
    );
});

test('citizen with incomplete profile is redirected to profile when attempting to create application', function () {
    $role = Role::where('code', 'masyarakat')->firstOrFail();
    $citizen = User::create([
        'role_id' => $role->id,
        'name' => 'Warga Baru',
        'email' => 'warga.baru@sipesat.test',
        'is_active' => true,
    ]);

    $service = Service::firstOrFail();

    $response = $this->actingAs($citizen)->get("/pengajuan/buat/{$service->code}");

    $response->assertRedirect(route('profile.edit'));
    $response->assertSessionHas('flash.type', 'warning');
});

test('citizen dashboard displays clean metrics and recent applications', function () {
    $role = Role::where('code', 'masyarakat')->firstOrFail();
    $citizen = User::create([
        'role_id' => $role->id,
        'name' => 'Warga Lengkap',
        'email' => 'warga.lengkap@sipesat.test',
        'is_active' => true,
    ]);

    $response = $this->actingAs($citizen)->get('/dashboard');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('dashboard/masyarakat')
        ->has('statusCounts')
        ->has('recentApplications')
        ->has('unreadNotifications')
    );
});

test('citizen can access select service page to view services and requirements', function () {
    $role = Role::where('code', 'masyarakat')->firstOrFail();
    $citizen = User::create([
        'role_id' => $role->id,
        'name' => 'Warga Pemohon',
        'email' => 'warga.pemohon@sipesat.test',
        'is_active' => true,
    ]);

    $response = $this->actingAs($citizen)->get('/pengajuan/buat');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('applications/select-service')
        ->has('services')
        ->has('services.0.code')
        ->has('services.0.requirements')
    );
});

test('citizen with complete profile can access create application page from service code', function () {
    $role = Role::where('code', 'masyarakat')->firstOrFail();
    $citizen = User::create([
        'role_id' => $role->id,
        'name' => 'Warga Lengkap Profil',
        'email' => 'warga.lengkap.profil@sipesat.test',
        'is_active' => true,
    ]);

    $citizen->profile()->create([
        'full_name' => 'Warga Lengkap Bin Fulan',
        'nik_ciphertext' => encrypt('1812012345678901'),
        'phone_ciphertext' => encrypt('081234567890'),
        'address_ciphertext' => encrypt('Tulang Bawang Barat'),
    ]);

    $service = Service::firstOrFail();

    $response = $this->actingAs($citizen)->get("/pengajuan/buat/{$service->code}");

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('applications/create')
        ->where('service.code', $service->code)
        ->has('service.requirements')
        ->has('service.form_fields')
    );
});
