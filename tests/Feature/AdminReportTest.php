<?php

use App\Models\Role;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Database\Seeders\ServiceSeeder;

beforeEach(function () {
    $this->seed([RoleSeeder::class, ServiceSeeder::class]);
});

test('admin can access reports page', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $admin = User::create([
        'role_id' => Role::where('code', 'admin')->firstOrFail()->id,
        'name' => 'Admin Laporan',
        'email' => 'admin.laporan@sipesat.test',
    ]);

    $this->actingAs($admin)
        ->get("http://{$internalHost}/admin/laporan")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/reports/index')
            ->has('report')
            ->has('applications')
        );
});

test('staff can access reports page', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $staff = User::create([
        'role_id' => Role::where('code', 'petugas')->firstOrFail()->id,
        'name' => 'Petugas Laporan',
        'email' => 'petugas.laporan@sipesat.test',
    ]);

    $this->actingAs($staff)
        ->get("http://{$internalHost}/petugas/laporan")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/reports/index')
            ->has('report')
            ->has('applications')
        );
});
