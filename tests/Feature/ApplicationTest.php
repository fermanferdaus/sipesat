<?php

use App\Models\Application;
use App\Models\Role;
use App\Models\Service;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Database\Seeders\ServiceSeeder;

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
