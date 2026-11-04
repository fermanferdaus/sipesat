<?php

use App\Models\Role;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Support\Facades\Hash;

beforeEach(function () {
    $this->seed(RoleSeeder::class);
});

test('public login on main domain renders citizen portal', function () {
    $response = $this->get('/login');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('auth/login')
    );
});

test('internal login is rendered on staff subdomain', function () {
    $response = $this->get('http://staff.localhost/login');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('auth/internal-login')
    );
});

test('admin dashboard is hidden with 404 on main domain', function () {
    $response = $this->get('/admin/dashboard');

    $response->assertNotFound();
});

test('petugas can login on staff subdomain and is redirected to staff dashboard', function () {
    $role = Role::where('code', 'petugas')->firstOrFail();
    $user = User::create([
        'role_id' => $role->id,
        'name' => 'Petugas Pelayanan',
        'email' => 'petugas.unit@sipesat.test',
        'password' => Hash::make('password123'),
        'phone' => '081234567890',
        'is_active' => true,
    ]);

    $response = $this->post('http://staff.localhost/login', [
        'email' => $user->email,
        'password' => 'password123',
    ]);

    $response->assertRedirect(route('staff.dashboard'));
    $this->assertAuthenticatedAs($user);
});

test('admin can login on staff subdomain and is redirected to admin dashboard', function () {
    $role = Role::where('code', 'admin')->firstOrFail();
    $user = User::create([
        'role_id' => $role->id,
        'name' => 'Admin SIPESAT',
        'email' => 'admin.unit@sipesat.test',
        'password' => Hash::make('password123'),
        'phone' => '081234567891',
        'is_active' => true,
    ]);

    $response = $this->post('http://staff.localhost/login', [
        'email' => $user->email,
        'password' => 'password123',
    ]);

    $response->assertRedirect(route('admin.dashboard'));
    $this->assertAuthenticatedAs($user);
});

test('masyarakat cannot login through internal portal on staff subdomain', function () {
    $role = Role::where('code', 'masyarakat')->firstOrFail();
    User::create([
        'role_id' => $role->id,
        'name' => 'Warga Masyarakat',
        'email' => 'warga@gmail.com',
        'password' => Hash::make('password123'),
        'phone' => '081234567892',
        'is_active' => true,
    ]);

    $response = $this->from('http://staff.localhost/login')->post('http://staff.localhost/login', [
        'email' => 'warga@gmail.com',
        'password' => 'password123',
    ]);

    $response->assertRedirect('http://staff.localhost/login');
    $this->assertGuest();
});
