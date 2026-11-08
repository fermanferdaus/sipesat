<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string $full_name
 * @property string $nik_ciphertext
 * @property string|null $nik_hmac
 * @property string|null $birth_place
 * @property Carbon|null $birth_date
 * @property string|null $gender
 * @property string|null $address_ciphertext
 * @property string|null $phone_ciphertext
 */
class UserProfile extends Model
{
    protected $fillable = [
        'user_id',
        'full_name',
        'nik_ciphertext',
        'nik_hmac',
        'birth_place',
        'birth_date',
        'gender',
        'address_ciphertext',
        'phone_ciphertext',
    ];

    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function getMaskedNik(): string
    {
        $nik = decrypt($this->nik_ciphertext);
        if (strlen($nik) < 6) {
            return str_repeat('*', strlen($nik));
        }

        return substr($nik, 0, 4).str_repeat('*', strlen($nik) - 6).substr($nik, -2);
    }
}
