<?php

namespace App\Http\Controllers\Web\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\InternalLoginRequest;
use App\Services\Auth\AuthService;
use App\Support\PortalContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LoginController extends Controller
{
    public function __construct(
        private readonly AuthService $authService,
    ) {}

    public function show(Request $request): Response
    {
        if (PortalContext::isInternal($request)) {
            return Inertia::render('auth/internal-login');
        }

        return Inertia::render('auth/login');
    }

    public function store(InternalLoginRequest $request): RedirectResponse
    {
        try {
            $user = $this->authService->loginInternal(
                $request->validated('email'),
                $request->validated('password'),
                $request->ip(),
            );

            $request->session()->regenerate();

            return redirect()->intended(
                $user->isAdmin() ? route('admin.dashboard') : route('staff.dashboard')
            );
        } catch (\Throwable $e) {
            return back()->with('flash', [
                'type' => 'error',
                'message' => $e->getMessage(),
            ]);
        }
    }

    public function destroy(): RedirectResponse
    {
        $this->authService->logout(auth()->user(), request()->ip());

        return redirect()->route('home');
    }
}
