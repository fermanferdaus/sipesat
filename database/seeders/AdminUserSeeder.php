<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $adminRole = Role::where('code', Role::ADMIN)->firstOrFail();
        $petugasRole = Role::where('code', Role::PETUGAS)->firstOrFail();

        User::firstOrCreate(
            ['email' => 'admin@sipesat.test'],
            [
                'name' => 'Administrator',
                'password' => Hash::make('password'),
                'role_id' => $adminRole->id,
                'account_status' => 'active',
                'email_verified_at' => now(),
            ],
        );

        User::firstOrCreate(
            ['email' => 'petugas@sipesat.test'],
            [
                'name' => 'Petugas Pelayanan',
                'password' => Hash::make('password'),
                'role_id' => $petugasRole->id,
                'account_status' => 'active',
                'email_verified_at' => now(),
            ],
        );
    }
}
