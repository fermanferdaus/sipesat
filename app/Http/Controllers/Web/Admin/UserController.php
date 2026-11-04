<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\User;
use App\Services\Admin\UserManagementService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function __construct(
        private readonly UserManagementService $userManagementService,
    ) {}

    public function index(Request $request): Response
    {
        $users = $this->userManagementService->list(
            $request->query('role'),
            $request->query('search'),
        );

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'roles' => Role::all(),
            'filters' => [
                'role' => $request->query('role'),
                'search' => $request->query('search'),
            ],
        ]);
    }

    public function edit(User $pengguna): Response
    {
        return Inertia::render('admin/users/edit', [
            'user' => $pengguna->load('role'),
            'roles' => Role::all(),
        ]);
    }

    public function update(Request $request, User $pengguna): RedirectResponse
    {
        if ($request->filled('role')) {
            $roleId = Role::where('code', $request->input('role'))->value('id');
            if ($roleId) {
                $request->merge(['role_id' => $roleId]);
            }
        }

        $request->validate([
            'name' => 'nullable|string|max:255',
            'role_id' => 'nullable|exists:roles,id',
            'account_status' => 'nullable|in:active,inactive,suspended',
        ]);

        $this->userManagementService->updateUser($pengguna, $request->only(['name', 'role_id', 'account_status']), $request->user());

        return redirect()->route('admin.users.index')->with('flash', [
            'type' => 'success',
            'message' => 'Pengguna berhasil diperbarui.',
        ]);
    }
}
