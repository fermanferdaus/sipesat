<?php

namespace App\Http\Controllers\Web\Auth;

use App\Http\Controllers\Controller;
use App\Services\Auth\AuthService;
use Illuminate\Http\RedirectResponse;

class GoogleAuthController extends Controller
{
    public function __construct(
        private readonly AuthService $authService,
    ) {}

    public function redirect(): RedirectResponse
    {
        return redirect()->away($this->authService->getGoogleRedirectUrl());
    }

    public function callback(): RedirectResponse
    {
        try {
            $user = $this->authService->handleGoogleCallback();

            if (! $user->hasCompleteProfile()) {
                return redirect()->route('profile.edit');
            }

            return redirect()->route('dashboard');
        } catch (\Throwable $e) {
            return redirect()->route('login')->with('flash', [
                'type' => 'error',
                'message' => $e->getMessage(),
            ]);
        }
    }
}
