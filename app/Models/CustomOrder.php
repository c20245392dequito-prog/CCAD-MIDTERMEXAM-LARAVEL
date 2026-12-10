<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomOrder extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'client_name',
        'contact_email',
        'contact_number',
        'delivery_address',
        'furniture_model_id',
        'wood_type_id',
        'finish_id',
        'custom_dimensions',
        'base_cost',
        'customization_fee',
        'deposit_paid',
        'total_price',
        'manufacturing_status',
        'payment_status',
        'total_amount_paid',
        'deposit_verified',
        'deposit_verified_at',
        'verified_by_user_id',
    ];

    protected function casts(): array
    {
        return [
            'base_cost' => 'decimal:2',
            'customization_fee' => 'decimal:2',
            'deposit_paid' => 'decimal:2',
            'total_price' => 'decimal:2',
            'total_amount_paid' => 'decimal:2',
            'deposit_verified' => 'boolean',
            'deposit_verified_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function verifiedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by_user_id');
    }

    public function furnitureModel(): BelongsTo
    {
        return $this->belongsTo(FurnitureModel::class);
    }

    public function woodType(): BelongsTo
    {
        return $this->belongsTo(WoodType::class);
    }

    public function finish(): BelongsTo
    {
        return $this->belongsTo(Finish::class);
    }

    public function payments(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(\App\Models\OrderPayment::class);
    }

    /**
     * Outstanding balance = total_price - total_amount_paid
     * total_amount_paid is recalculated after every payment collection.
     */
    public function getRemainingBalanceAttribute(): float
    {
        return max(0, (float) $this->total_price - (float) $this->total_amount_paid);
    }
}
