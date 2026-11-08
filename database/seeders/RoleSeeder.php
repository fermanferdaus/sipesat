<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['code' => 'masyarakat', 'name' => 'Masyarakat'],
            ['code' => 'petugas', 'name' => 'Petugas Pelayanan'],
            ['code' => 'admin', 'name' => 'Administrator'],
        ];

        foreach ($roles as $role) {
            Role::firstOrCreate(['code' => $role['code']], $role);
        }
    }
}
