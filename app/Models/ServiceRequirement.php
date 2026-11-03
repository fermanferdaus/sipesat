<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $service_id
 * @property string $label
 * @property string|null $description
 * @property string $requirement_type
 * @property bool $is_required
 * @property bool $is_online_upload
 * @property bool $is_physical_document
 * @property string|null $allowed_file_types
 * @property int|null $max_file_size_kb
 * @property int $sort_order
 */
class ServiceRequirement extends Model
{
    protected $fillable = [
        'service_id', 'label', 'description', 'requirement_type',
        'is_required', 'is_online_upload', 'is_physical_document',
        'allowed_file_types', 'max_file_size_kb', 'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'is_required' => 'boolean',
            'is_online_upload' => 'boolean',
            'is_physical_document' => 'boolean',
            'max_file_size_kb' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }
}
