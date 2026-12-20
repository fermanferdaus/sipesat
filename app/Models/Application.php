<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $registration_number
 * @property int $user_id
 * @property int $service_id
 * @property string $status
 * @property array|null $form_data
 * @property Carbon|null $submitted_at
 * @property-read Service $service
 * @property-read User $user
 * @property-read Collection<int, ApplicationDocument> $documents
 */
class Application extends Model
{
    public const STATUS_DRAFT = 'draft';

    public const STATUS_AWAITING_PAYMENT = 'awaiting_payment';

    public const STATUS_PENDING = 'pending_verification';

    public const STATUS_NEEDS_CORRECTION = 'needs_correction';

    public const STATUS_VERIFIED = 'verified';

    public const STATUS_PROCESSING = 'processing';

    public const STATUS_READY = 'ready_for_pickup';

    public const STATUS_PICKED_UP = 'picked_up';

    public const STATUS_REJECTED = 'rejected';

    public const STATUSES = [
        self::STATUS_DRAFT,
        self::STATUS_AWAITING_PAYMENT,
        self::STATUS_PENDING,
        self::STATUS_NEEDS_CORRECTION,
        self::STATUS_VERIFIED,
        self::STATUS_PROCESSING,
        self::STATUS_READY,
        self::STATUS_PICKED_UP,
        self::STATUS_REJECTED,
    ];

    public const STATUS_LABELS = [
        self::STATUS_DRAFT => 'Draft',
        self::STATUS_AWAITING_PAYMENT => 'Menunggu Pembayaran',
        self::STATUS_PENDING => 'Menunggu Verifikasi',
        self::STATUS_NEEDS_CORRECTION => 'Perlu Perbaikan',
        self::STATUS_VERIFIED => 'Terverifikasi',
        self::STATUS_PROCESSING => 'Sedang Diproses',
        self::STATUS_READY => 'Selesai - Siap Diambil',
        self::STATUS_PICKED_UP => 'Sudah Diambil',
        self::STATUS_REJECTED => 'Ditolak',
    ];

    public const ALLOWED_TRANSITIONS = [
        self::STATUS_DRAFT => [self::STATUS_AWAITING_PAYMENT, self::STATUS_PENDING],
        self::STATUS_AWAITING_PAYMENT => [self::STATUS_PENDING],
        self::STATUS_PENDING => [self::STATUS_NEEDS_CORRECTION, self::STATUS_VERIFIED, self::STATUS_REJECTED],
        self::STATUS_NEEDS_CORRECTION => [self::STATUS_PENDING],
        self::STATUS_VERIFIED => [self::STATUS_PROCESSING, self::STATUS_REJECTED],
        self::STATUS_PROCESSING => [self::STATUS_READY, self::STATUS_NEEDS_CORRECTION],
        self::STATUS_READY => [self::STATUS_PICKED_UP],
        self::STATUS_PICKED_UP => [],
        self::STATUS_REJECTED => [],
    ];

    protected $fillable = [
        'registration_number', 'user_id', 'service_id',
        'status', 'form_data', 'ready_document_path', 'submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'form_data' => 'array',
            'submitted_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    /**
     * @return HasMany<ApplicationDocument, $this>
     */
    public function documents(): HasMany
    {
        return $this->hasMany(ApplicationDocument::class);
    }

    /**
     * @return HasMany<Notification, $this>
     */
    public function notifications(): HasMany
    {
        return $this->hasMany(Notification::class);
    }

    public function statusHistories(): HasMany
    {
        return $this->hasMany(ApplicationStatusHistory::class)->orderByDesc('created_at');
    }

    public function pickupRecord(): HasOne
    {
        return $this->hasOne(PickupRecord::class);
    }

    /**
     * @return HasMany<Payment, $this>
     */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class)->orderByDesc('id');
    }

    /**
     * @return HasOne<Payment, $this>
     */
    public function latestPayment(): HasOne
    {
        return $this->hasOne(Payment::class)->latestOfMany();
    }

    public function canTransitionTo(string $newStatus): bool
    {
        $allowed = self::ALLOWED_TRANSITIONS[$this->status] ?? [];

        return in_array($newStatus, $allowed, true);
    }

    public function getStatusLabel(): string
    {
        return self::STATUS_LABELS[$this->status] ?? $this->status;
    }
}
