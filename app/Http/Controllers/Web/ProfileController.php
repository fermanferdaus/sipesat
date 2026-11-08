<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\UpdatePasswordRequest;
use App\Http\Requests\Profile\UpdateProfilePhotoRequest;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Services\Profile\ProfileService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function __construct(
        private readonly ProfileService $profileService,
    ) {}

    public function edit(Request $request): Response
    {
        $profileData = $this->profileService->getDecryptedProfile($request->user());

        return Inertia::render('profile/edit', [
            'profile' => $profileData,
        ]);
    }

    public function update(UpdateProfileRequest $request): RedirectResponse
    {
        $this->profileService->updateProfile($request->user(), $request->validated());

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Profil berhasil diperbarui.',
        ]);
    }

    public function updatePhoto(UpdateProfilePhotoRequest $request): RedirectResponse
    {
        $this->profileService->updatePhoto($request->user(), $request->file('photo'));

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Foto profil berhasil diperbarui.',
        ]);
    }

    public function deletePhoto(Request $request): RedirectResponse
    {
        $this->profileService->deletePhoto($request->user());

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Foto profil berhasil dihapus.',
        ]);
    }

    public function updatePassword(UpdatePasswordRequest $request): RedirectResponse
    {
        $this->profileService->updatePassword($request->user(), $request->validated('password'));

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Kata sandi akun berhasil diperbarui.',
        ]);
    }
}
