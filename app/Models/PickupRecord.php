<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $application_id
 * @property int|null $handed_over_by
 * @property Carbon $picked_up_at
 * @property string|null $verification_note
 * @property string|null $handover_proof_path
 */
class PickupRecord extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'application_id', 'handed_over_by', 'picked_up_at', 'verification_note', 'handover_proof_path',
    ];

    protected $casts = [
        'picked_up_at' => 'datetime',
        'created_at' => 'datetime',
    ];

    public static function boot(): void
    {
        parent::boot();
        static::creating(function ($model) {
            $model->created_at = $model->freshTimestamp();
        });
    }

    public function application(): BelongsTo
    {
        return $this->belongsTo(Application::class);
    }

    public function handedOverBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'handed_over_by');
    }
}
