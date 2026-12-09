<?php

namespace App\Http\Controllers\Web\Admin;

use App\Exceptions\BadRequestException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\UpdateUserRequest;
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

    public function create(): Response
    {
        return Inertia::render('admin/users/create');
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $roleId = Role::where('code', $validated['role'])->value('id');

        $this->userManagementService->createInternalUser([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'role_id' => $roleId,
        ], $request->user());

        return redirect()->route('admin.users.index')->with('flash', [
            'type' => 'success',
            'message' => 'Akun personel internal berhasil ditambahkan.',
        ]);
    }

    public function edit(User $pengguna): Response
    {
        return Inertia::render('admin/users/edit', [
            'user' => $pengguna->load('role'),
            'roles' => Role::all(),
        ]);
    }

    public function update(UpdateUserRequest $request, User $pengguna): RedirectResponse
    {
        $this->userManagementService->updateUser(
            $pengguna,
            $request->validated(),
            $request->user(),
        );

        return redirect()->route('admin.users.index')->with('flash', [
            'type' => 'success',
            'message' => 'Pengguna berhasil diperbarui.',
        ]);
    }

    public function destroy(Request $request, User $pengguna): RedirectResponse
    {
        try {
            $this->userManagementService->deleteUser($pengguna, $request->user());

            return redirect()->route('admin.users.index')->with('flash', [
                'type' => 'success',
                'message' => 'Akun pengguna berhasil dihapus.',
            ]);
        } catch (BadRequestException $e) {
            return back()->with('flash', [
                'type' => 'error',
                'message' => $e->getMessage(),
            ]);
        }
    }
}
