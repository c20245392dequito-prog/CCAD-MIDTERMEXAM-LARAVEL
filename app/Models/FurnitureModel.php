<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class FurnitureModel extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'base_cost',
        'image_path',
        'image_fit',
        'image_position',
        'image_zoom',
    ];

    protected $attributes = [
        'image_fit' => 'cover',
        'image_position' => 'center',
        'image_zoom' => 100,
    ];

    protected $appends = [
        'image_url',
    ];

    protected function casts(): array
    {
        return [
            'base_cost' => 'decimal:2',
            'image_zoom' => 'integer',
        ];
    }

    public function getImageUrlAttribute(): ?string
    {
        if (! $this->image_path) {
            return null;
        }

        if (str_starts_with($this->image_path, 'http://')
            || str_starts_with($this->image_path, 'https://')
            || str_starts_with($this->image_path, '/')) {
            return $this->image_path;
        }

        return Storage::url($this->image_path);
    }

    public function customOrders(): HasMany
    {
        return $this->hasMany(CustomOrder::class);
    }
}
