<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $service_id
 * @property string $field_key
 * @property string $label
 * @property string $field_type
 * @property array|null $validation_rules
 * @property array|null $options
 * @property string|null $placeholder
 * @property string|null $help_text
 * @property bool $is_required
 * @property int $sort_order
 */
class ServiceFormField extends Model
{
    protected $fillable = [
        'service_id', 'field_key', 'label', 'field_type',
        'validation_rules', 'options', 'placeholder', 'help_text',
        'is_required', 'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'validation_rules' => 'array',
            'options' => 'array',
            'is_required' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }
}
