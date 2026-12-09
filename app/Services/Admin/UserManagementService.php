<?php

namespace App\Services\Admin;

use App\Exceptions\BadRequestException;
use App\Models\AuditLog;
use App\Models\Role;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Hash;

class UserManagementService
{
    public function list(?string $role = null, ?string $search = null, int $perPage = 15): LengthAwarePaginator
    {
        $query = User::with(['role', 'profile'])
            ->orderByDesc('created_at');

        if ($role) {
            $query->whereHas('role', fn ($q) => $q->where('code', $role));
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $paginator = $query->paginate($perPage);

        $paginator->getCollection()->transform(
            fn (User $user) => $user->setAttribute('has_complete_profile', $user->hasCompleteProfile()),
        );

        return $paginator;
    }

    public function updateUser(User $user, array $data, User $admin): User
    {
        $roleId = $data['role_id'] ?? null;
        if (! $roleId && isset($data['role'])) {
            $roleId = Role::where('code', $data['role'])->value('id');
        }

        if ($roleId !== null) {
            $role = Role::where('id', $roleId)->firstOrFail();
            $validRoles = [Role::MASYARAKAT, Role::PETUGAS, Role::ADMIN];
            if (! in_array($role->code, $validRoles, true)) {
                throw new BadRequestException('Role tidak valid.');
            }

            if ($user->id === $admin->id && $role->code !== Role::ADMIN) {
                throw new BadRequestException('Anda tidak dapat menurunkan peran akun Anda sendiri.');
            }
        }

        if ($user->id === $admin->id && isset($data['account_status']) && $data['account_status'] !== 'active') {
            throw new BadRequestException('Anda tidak dapat menonaktifkan akun Anda sendiri.');
        }

        $updateFields = [
            'name' => $data['name'] ?? null,
            'role_id' => $roleId,
            'account_status' => $data['account_status'] ?? null,
        ];

        if (! empty($data['password'])) {
            $updateFields['password'] = Hash::make($data['password']);
        }

        $user->update(array_filter($updateFields, fn ($v) => $v !== null));

        AuditLog::log('user_updated', 'user', $user->id, $admin->id, [
            'changes' => array_keys(array_filter($updateFields, fn ($v) => $v !== null)),
        ]);

        return $user->fresh('role');
    }

    public function createInternalUser(array $data, User $admin): User
    {
        $role = Role::where('id', $data['role_id'])->firstOrFail();

        if ($role->code === Role::MASYARAKAT) {
            throw new BadRequestException('Akun masyarakat dibuat melalui registrasi Google OAuth.');
        }

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role_id' => $role->id,
            'account_status' => 'active',
            'email_verified_at' => now(),
        ]);

        AuditLog::log('user_created', 'user', $user->id, $admin->id, [
            'role' => $role->code,
        ]);

        return $user->load('role');
    }
}
