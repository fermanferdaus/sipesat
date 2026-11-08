<?php

namespace App\Services\Profile;

use App\Config\AppConfig;
use App\Exceptions\BadRequestException;
use App\Models\AuditLog;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;

class ProfileService
{
    public function updatePhoto(User $user, UploadedFile $photo): void
    {
        $disk = Storage::disk('public');
        $oldPath = $user->profile_photo_path;
        $newPath = $photo->store('profile-photos', 'public');

        if ($newPath === false) {
            throw new RuntimeException('Foto profil gagal disimpan.');
        }

        try {
            $user->update(['profile_photo_path' => $newPath]);
        } catch (Throwable $exception) {
            $disk->delete($newPath);

            throw $exception;
        }

        if ($oldPath) {
            $disk->delete($oldPath);
        }
    }

    public function deletePhoto(User $user): void
    {
        $oldPath = $user->profile_photo_path;

        if (! $oldPath) {
            return;
        }

        $user->update(['profile_photo_path' => null]);
        Storage::disk('public')->delete($oldPath);
    }

    public function updatePassword(User $user, string $newPassword): void
    {
        $user->update([
            'password' => Hash::make($newPassword),
        ]);

        AuditLog::log('password_changed', 'user', $user->id, $user->id);
    }

    public function updateProfile(User $user, array $data): UserProfile
    {
        $this->validateNik($data['nik'] ?? '');

        return DB::transaction(function () use ($user, $data): UserProfile {
            $nikChanged = false;

            $profile = $user->profile;
            if ($profile && isset($data['nik'])) {
                $existingNik = decrypt($profile->nik_ciphertext);
                $nikChanged = $existingNik !== $data['nik'];
            }

            $profileData = [
                'full_name' => $data['full_name'],
                'nik_ciphertext' => encrypt($data['nik']),
                'nik_hmac' => hash_hmac('sha256', $data['nik'], AppConfig::getNikHmacKey()),
                'birth_place' => $data['birth_place'] ?? null,
                'birth_date' => $data['birth_date'] ?? null,
                'gender' => $data['gender'] ?? null,
                'address_ciphertext' => isset($data['address']) ? encrypt($data['address']) : null,
                'phone_ciphertext' => isset($data['phone']) ? encrypt($data['phone']) : null,
            ];

            $profile = UserProfile::updateOrCreate(
                ['user_id' => $user->id],
                $profileData,
            );

            if ($user->name !== $data['full_name']) {
                $user->update(['name' => $data['full_name']]);
            }

            if ($nikChanged) {
                AuditLog::log('nik_changed', 'user_profile', $profile->id, $user->id);
            }

            return $profile->fresh();
        });
    }

    public function getDecryptedProfile(User $user): ?array
    {
        $profile = $user->profile;
        if (! $profile) {
            return null;
        }

        return [
            'full_name' => $profile->full_name,
            'nik' => $profile->nik_ciphertext ? decrypt($profile->nik_ciphertext) : '',
            'birth_place' => $profile->birth_place,
            'birth_date' => $profile->birth_date?->format('Y-m-d'),
            'gender' => $profile->gender,
            'address' => $profile->address_ciphertext ? decrypt($profile->address_ciphertext) : '',
            'phone' => $profile->phone_ciphertext ? decrypt($profile->phone_ciphertext) : '',
        ];
    }

    private function validateNik(string $nik): void
    {
        if (empty($nik)) {
            throw new BadRequestException('NIK wajib diisi.');
        }

        if (! preg_match('/^\d{16}$/', $nik)) {
            throw new BadRequestException('NIK harus terdiri dari 16 digit angka.');
        }
    }
}
