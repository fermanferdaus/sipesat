<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string|null $name
 * @property string|null $profile_photo_path
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property string|null $password
 * @property int $role_id
 * @property string $account_status
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Role $role
 * @property-read UserProfile|null $profile
 */
#[Fillable(['name', 'email', 'password', 'role_id', 'account_status', 'profile_photo_path'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    public function profile(): HasOne
    {
        return $this->hasOne(UserProfile::class);
    }

    public function oauthAccounts(): HasMany
    {
        return $this->hasMany(OauthAccount::class);
    }

    /**
     * @return HasMany<Application, $this>
     */
    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }

    public function notifications(): HasMany
    {
        return $this->hasMany(Notification::class);
    }

    public function isAdmin(): bool
    {
        return $this->role->code === 'admin';
    }

    public function isPetugas(): bool
    {
        return $this->role->code === 'petugas';
    }

    public function isStaff(): bool
    {
        return $this->isPetugas();
    }

    public function isMasyarakat(): bool
    {
        return $this->role->code === 'masyarakat';
    }

    public function isActive(): bool
    {
        return ($this->account_status ?? 'active') === 'active';
    }

    public function hasCompleteProfile(): bool
    {
        if (! $this->profile) {
            return false;
        }

        return $this->profile->full_name
            && $this->profile->nik_ciphertext
            && $this->profile->birth_place
            && $this->profile->birth_date
            && $this->profile->gender
            && $this->profile->address_ciphertext
            && $this->profile->phone_ciphertext;
    }
}
