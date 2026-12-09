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

test('internal login is rendered on internal subdomain', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $response = $this->get("http://{$internalHost}/login");

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('auth/internal-login')
    );
});

test('admin dashboard is hidden with 404 on main domain', function () {
    $response = $this->get('/admin/dashboard');

    $response->assertNotFound();
});

test('petugas dashboard is hidden with 404 on main domain', function () {
    $response = $this->get('/petugas/dashboard');

    $response->assertNotFound();
});

test('petugas can login on internal subdomain and is redirected to staff dashboard', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $role = Role::where('code', 'petugas')->firstOrFail();
    $user = User::create([
        'role_id' => $role->id,
        'name' => 'Petugas Pelayanan',
        'email' => 'petugas.unit@sipesat.test',
        'password' => Hash::make('password123'),
        'phone' => '081234567890',
        'is_active' => true,
    ]);

    $response = $this->post("http://{$internalHost}/login", [
        'email' => $user->email,
        'password' => 'password123',
    ]);

    $response->assertRedirect(route('staff.dashboard'));
    $this->assertAuthenticatedAs($user);
});

test('admin can login on internal subdomain and is redirected to admin dashboard', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $role = Role::where('code', 'admin')->firstOrFail();
    $user = User::create([
        'role_id' => $role->id,
        'name' => 'Admin SIPESAT',
        'email' => 'admin.unit@sipesat.test',
        'password' => Hash::make('password123'),
        'phone' => '081234567891',
        'is_active' => true,
    ]);

    $response = $this->post("http://{$internalHost}/login", [
        'email' => $user->email,
        'password' => 'password123',
    ]);

    $response->assertRedirect(route('admin.dashboard'));
    $this->assertAuthenticatedAs($user);
});

test('masyarakat cannot login through internal portal on internal subdomain', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $role = Role::where('code', 'masyarakat')->firstOrFail();
    User::create([
        'role_id' => $role->id,
        'name' => 'Warga Masyarakat',
        'email' => 'warga@gmail.com',
        'password' => Hash::make('password123'),
        'phone' => '081234567892',
        'is_active' => true,
    ]);

    $response = $this->from("http://{$internalHost}/login")->post("http://{$internalHost}/login", [
        'email' => 'warga@gmail.com',
        'password' => 'password123',
    ]);

    $response->assertRedirect("http://{$internalHost}/login");
    $this->assertGuest();
});

test('authenticated admin accessing internal subdomain dashboard is redirected to admin dashboard', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $role = Role::where('code', 'admin')->firstOrFail();
    $admin = User::factory()->create(['role_id' => $role->id]);

    $response = $this->actingAs($admin)->get("http://{$internalHost}/dashboard");

    $response->assertRedirect(route('admin.dashboard'));
});

test('authenticated staff accessing internal subdomain dashboard is redirected to staff dashboard', function () {
    $internalHost = 'localhost:'.config('app.internal_port');
    $role = Role::where('code', 'petugas')->firstOrFail();
    $staff = User::factory()->create(['role_id' => $role->id]);

    $response = $this->actingAs($staff)->get("http://{$internalHost}/dashboard");

    $response->assertRedirect(route('staff.dashboard'));
});

test('authenticated admin accessing root dashboard route is redirected to admin dashboard', function () {
    $internalPort = (int) config('app.internal_port');
    $role = Role::where('code', 'admin')->firstOrFail();
    $admin = User::factory()->create(['role_id' => $role->id]);

    $response = $this->actingAs($admin)->get('/dashboard');

    $response->assertRedirect("http://localhost:{$internalPort}/admin/dashboard");
});
