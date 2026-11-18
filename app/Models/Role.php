<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $code
 * @property string $name
 */
class Role extends Model
{
    protected $fillable = ['code', 'name'];

    public const MASYARAKAT = 'masyarakat';

    public const PETUGAS = 'petugas';

    public const ADMIN = 'admin';

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }
}
