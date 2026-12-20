<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $application_id
 * @property int $user_id
 * @property string $external_id
 * @property string|null $xendit_invoice_id
 * @property string|null $payment_request_id
 * @property string|null $invoice_url
 * @property string|null $payment_code
 * @property string|null $action_type
 * @property int $amount
 * @property string $status
 * @property string|null $payment_method
 * @property string|null $payment_channel
 * @property Carbon|null $paid_at
 * @property Carbon|null $expires_at
 * @property array<string, mixed>|null $raw_payload
 * @property-read Application $application
 * @property-read User $user
 */
class Payment extends Model
{
    public const STATUS_PENDING = 'pending';

    public const STATUS_PAID = 'paid';

    public const STATUS_EXPIRED = 'expired';

    public const STATUS_FAILED = 'failed';

    protected $fillable = [
        'application_id',
        'user_id',
        'external_id',
        'xendit_invoice_id',
        'payment_request_id',
        'invoice_url',
        'payment_code',
        'action_type',
        'amount',
        'status',
        'payment_method',
        'payment_channel',
        'paid_at',
        'expires_at',
        'raw_payload',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'paid_at' => 'datetime',
            'expires_at' => 'datetime',
            'raw_payload' => 'array',
        ];
    }

    public function application(): BelongsTo
    {
        return $this->belongsTo(Application::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function isPaid(): bool
    {
        return $this->status === self::STATUS_PAID;
    }

    public function isPending(): bool
    {
        return $this->status === self::STATUS_PENDING;
    }
}
