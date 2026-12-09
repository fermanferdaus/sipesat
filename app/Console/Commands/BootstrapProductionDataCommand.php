<?php

namespace App\Console\Commands;

use App\Models\Role;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class BootstrapProductionDataCommand extends Command
{
    protected $signature = 'app:bootstrap-data';

    protected $description = 'Seed initial roles, services, site settings, and initial admin account if empty';

    public function handle(): int
    {
        if (Role::count() === 0) {
            $this->call('db:seed', ['--class' => 'RoleSeeder', '--force' => true]);
        }

        if (Service::count() === 0) {
            $this->info('Seeding initial services...');
            $this->call('db:seed', ['--class' => 'ServiceSeeder', '--force' => true]);
        }

        if (SiteSetting::count() === 0) {
            $this->info('Seeding initial site settings...');
            $this->call('db:seed', ['--class' => 'SiteSettingSeeder', '--force' => true]);
        }

        $adminEmail = trim((string) config('sipesat.admin_seed.email', ''));
        $adminPassword = (string) config('sipesat.admin_seed.password', '');
        $adminName = trim((string) config('sipesat.admin_seed.name', '')) ?: 'Administrator';

        if ($adminEmail !== '' && $adminPassword !== '') {
            $this->info('Ensuring initial administrator account exists...');
            $adminRole = Role::where('code', Role::ADMIN)->firstOrFail();

            User::firstOrCreate(
                ['email' => $adminEmail],
                [
                    'name' => $adminName,
                    'password' => Hash::make($adminPassword),
                    'role_id' => $adminRole->id,
                    'account_status' => 'active',
                    'email_verified_at' => now(),
                ],
            );
        } elseif (User::count() === 0) {
            $this->info('Seeding default administrator & staff accounts...');
            $this->call('db:seed', ['--class' => 'AdminUserSeeder', '--force' => true]);
        }

        return self::SUCCESS;
    }
}
