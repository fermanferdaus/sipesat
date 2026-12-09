<?php

namespace App\Services\Auth;

use App\Exceptions\BadRequestException;
use App\Exceptions\UnauthorizedException;
use App\Models\AuditLog;
use App\Models\OauthAccount;
use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\AbstractProvider;

class AuthService
{
    public function getGoogleRedirectUrl(): string
    {
        /** @var AbstractProvider $driver */
        $driver = Socialite::driver('google');

        return $driver->stateless()->redirect()->getTargetUrl();
    }

    public function handleGoogleCallback(): User
    {
        /** @var AbstractProvider $driver */
        $driver = Socialite::driver('google');
        $googleUser = $driver->stateless()->user();

        return DB::transaction(function () use ($googleUser): User {
            $oauth = OauthAccount::where('provider', 'google')
                ->where('provider_subject', $googleUser->getId())
                ->first();

            if ($oauth) {
                $user = $oauth->user;
                if (! $user->isActive()) {
                    throw new UnauthorizedException('Akun Anda telah dinonaktifkan.');
                }
                Auth::login($user, true);

                return $user;
            }

            $existingUser = User::where('email', $googleUser->getEmail())->first();

            if ($existingUser) {
                if (! $existingUser->isMasyarakat()) {
                    throw new BadRequestException('Email ini terdaftar sebagai akun internal. Gunakan login internal.');
                }

                if (! $existingUser->isActive()) {
                    throw new UnauthorizedException('Akun Anda telah dinonaktifkan.');
                }

                $existingUser->oauthAccounts()->create([
                    'provider' => 'google',
                    'provider_subject' => $googleUser->getId(),
                ]);

                if (! $existingUser->name && $googleUser->getName()) {
                    $existingUser->update(['name' => $googleUser->getName()]);
                }

                Auth::login($existingUser, true);

                return $existingUser;
            }

            $masyarakatRole = Role::where('code', Role::MASYARAKAT)->firstOrFail();

            $user = User::create([
                'name' => $googleUser->getName(),
                'email' => $googleUser->getEmail(),
                'role_id' => $masyarakatRole->id,
                'email_verified_at' => now(),
                'account_status' => 'active',
            ]);

            $user->oauthAccounts()->create([
                'provider' => 'google',
                'provider_subject' => $googleUser->getId(),
            ]);

            AuditLog::log('user_registered', 'user', $user->id, $user->id, [
                'method' => 'google_oauth',
            ]);

            Auth::login($user, true);

            return $user;
        });
    }

    public function loginInternal(string $email, string $password, ?string $ipAddress = null): User
    {
        $user = User::where('email', $email)->first();

        if (! $user || ! $user->password || ! Hash::check($password, $user->password)) {
            throw new UnauthorizedException('Email atau password salah.');
        }

        if (! $user->isActive()) {
            throw new UnauthorizedException('Akun Anda telah dinonaktifkan.');
        }

        if ($user->isMasyarakat()) {
            throw new BadRequestException('Gunakan login Google untuk akun masyarakat.');
        }

        Auth::login($user, true);

        AuditLog::log('login', 'user', $user->id, $user->id, null, $ipAddress);

        return $user;
    }

    public function logout(?User $user = null, ?string $ipAddress = null): void
    {
        if ($user) {
            AuditLog::log('logout', 'user', $user->id, $user->id, null, $ipAddress);
        }

        Auth::guard('web')->logout();
        request()->session()->invalidate();
        request()->session()->regenerateToken();
    }
}
