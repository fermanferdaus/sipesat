<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $code
 * @property string $name
 * @property string|null $unit
 * @property string $description
 * @property string $publication_status
 * @property string|null $pickup_instructions
 * @property string|null $estimated_duration
 * @property string|null $estimated_cost
 * @property Carbon|null $verified_at
 * @property string|null $source_reference
 * @property int $sort_order
 * @property-read Collection<int, ServiceRequirement> $requirements
 * @property-read Collection<int, ServiceFormField> $formFields
 */
class Service extends Model
{
    protected $fillable = [
        'code', 'name', 'unit', 'description', 'publication_status',
        'pickup_instructions', 'estimated_duration', 'estimated_cost',
        'verified_at', 'source_reference', 'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'verified_at' => 'datetime',
            'sort_order' => 'integer',
        ];
    }

    public function requirements(): HasMany
    {
        return $this->hasMany(ServiceRequirement::class)->orderBy('sort_order');
    }

    public function formFields(): HasMany
    {
        return $this->hasMany(ServiceFormField::class)->orderBy('sort_order');
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }

    public function isActive(): bool
    {
        return $this->publication_status === 'active';
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('publication_status', 'active');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->whereIn('publication_status', ['active']);
    }
}
