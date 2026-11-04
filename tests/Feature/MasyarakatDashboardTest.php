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
