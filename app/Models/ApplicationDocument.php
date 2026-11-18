<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $application_id
 * @property int|null $requirement_id
 * @property string $storage_path
 * @property string $original_filename
 * @property string $mime_type
 * @property int $file_size
 * @property Carbon $uploaded_at
 * @property-read Application $application
 * @property-read ServiceRequirement|null $requirement
 */
class ApplicationDocument extends Model
{
    protected $fillable = [
        'application_id', 'requirement_id', 'storage_path',
        'original_filename', 'mime_type', 'file_size', 'uploaded_at',
    ];

    protected function casts(): array
    {
        return [
            'file_size' => 'integer',
            'uploaded_at' => 'datetime',
        ];
    }

    public function application(): BelongsTo
    {
        return $this->belongsTo(Application::class);
    }

    public function requirement(): BelongsTo
    {
        return $this->belongsTo(ServiceRequirement::class, 'requirement_id');
    }
}
