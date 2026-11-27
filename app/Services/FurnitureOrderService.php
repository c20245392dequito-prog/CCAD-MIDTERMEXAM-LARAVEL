<?php

namespace App\Services;

use App\Models\CustomOrder;
use App\Models\FurnitureModel;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class FurnitureOrderService
{
    public function createFurniture(array $data): FurnitureModel
    {
        return DB::transaction(
            fn () => FurnitureModel::create($data)
        );
    }

    public function updateFurniture(
        FurnitureModel $furniture,
        array $data
    ): FurnitureModel {
        return DB::transaction(function () use ($furniture, $data) {
            $furniture->update($data);

            return $furniture->refresh();
        });
    }

    public function createOrder(array $data, ?int $userId = null): CustomOrder
    {
        return DB::transaction(function () use ($data, $userId) {
            $furniture = FurnitureModel::findOrFail(
                $data['furniture_model_id']
            );

            $data['user_id'] = $userId ?? ($data['user_id'] ?? null);

            $data['contact_email'] = strtolower(
                trim($data['contact_email'])
            );

            $data['custom_dimensions'] = $this->cleanDimensions(
                $data['custom_dimensions']
            );

            // Always enforce base cost from the database record
            $data['base_cost'] = $furniture->base_cost;

            // Automatically compute customization fee from chosen materials and dimensions if not provided
            if (!isset($data['customization_fee']) || $data['customization_fee'] === null || $data['customization_fee'] === '') {
                $data['customization_fee'] = $this->computeCustomizationFee(
                    $data['wood_type_id'] ?? null,
                    $data['finish_id'] ?? null,
                    $data['custom_dimensions'] ?? ''
                );
            }

            $data['total_price'] =
                (float) $data['base_cost']
                + (float) $data['customization_fee'];

            $data['deposit_paid'] = $data['deposit_paid'] ?? 0;

            $data['manufacturing_status'] =
                $data['manufacturing_status'] ?? 'Pending';

            // Check if initial deposit qualifies for In Production
            $this->checkDeposit(
                $data['manufacturing_status'],
                (float) $data['deposit_paid'],
                (float) $data['total_price']
            );

            if ((float) $data['deposit_paid'] >= ((float) $data['total_price'] * 0.40)) {
                $data['deposit_verified'] = $data['deposit_verified'] ?? false;
            } else {
                $data['deposit_verified'] = false;
            }

            return CustomOrder::create($data);
        });
    }

    public function updateOrder(
        CustomOrder $order,
        array $data
    ): CustomOrder {
        return DB::transaction(function () use ($order, $data) {
            $modelId = $data['furniture_model_id']
                ?? $order->furniture_model_id;

            $furniture = FurnitureModel::findOrFail($modelId);

            $email = $data['contact_email']
                ?? $order->contact_email;

            $dimensions = $data['custom_dimensions']
                ?? $order->custom_dimensions;

            $fee = $data['customization_fee']
                ?? $order->customization_fee;

            $deposit = $data['deposit_paid']
                ?? $order->deposit_paid;

            $status = $data['manufacturing_status']
                ?? $order->manufacturing_status;

            $baseCost = (float) $furniture->base_cost;
            $totalPrice = $baseCost + (float) $fee;

            $this->checkDeposit(
                $status,
                (float) $deposit,
                $totalPrice
            );

            $data['contact_email'] = strtolower(trim($email));
            $data['custom_dimensions'] = $this->cleanDimensions(
                $dimensions
            );
            $data['base_cost'] = $baseCost;
            $data['customization_fee'] = $fee;
            $data['deposit_paid'] = $deposit;
            $data['total_price'] = $totalPrice;
            $data['manufacturing_status'] = $status;

            $order->update($data);

            return $order->refresh();
        });
    }

    public function verifyDeposit(
        CustomOrder $order,
        float $amount,
        int $verifiedByUserId
    ): CustomOrder {
        return DB::transaction(function () use ($order, $amount, $verifiedByUserId) {
            $minDeposit = (float) $order->total_price * 0.40;

            if ($amount < $minDeposit) {
                throw ValidationException::withMessages([
                    'deposit_paid' => "Verified deposit must be at least 40% of the total price (₱" . number_format($minDeposit, 2) . ").",
                ]);
            }

            $updateData = [
                'deposit_paid' => $amount,
                'deposit_verified' => true,
                'deposit_verified_at' => now(),
                'verified_by_user_id' => $verifiedByUserId,
            ];

            // Automatically transition Pending orders to In Production ("Still on Customization")
            if ($order->manufacturing_status === 'Pending') {
                $updateData['manufacturing_status'] = 'In Production';
            }

            $order->update($updateData);

            return $order->refresh();
        });
    }

    public function updateStatus(
        CustomOrder $order,
        string $status
    ): CustomOrder {
        return DB::transaction(function () use ($order, $status) {
            $allowed = ['Pending', 'In Production', 'Completed', 'Cancelled'];

            if (! in_array($status, $allowed, true)) {
                throw ValidationException::withMessages([
                    'manufacturing_status' => "Invalid status '{$status}'. Allowed: " . implode(', ', $allowed),
                ]);
            }

            // Business rule: 40% deposit must be met before In Production
            if ($status === 'In Production') {
                $this->checkDeposit(
                    $status,
                    (float) $order->deposit_paid,
                    (float) $order->total_price
                );
            }

            $order->update([
                'manufacturing_status' => $status,
            ]);

            return $order->refresh();
        });
    }

    public function computeCustomizationFee(
        mixed $wood,
        mixed $finish,
        string $dimensions
    ): float {
        $woodModel = is_numeric($wood) ? \App\Models\WoodType::find($wood) : $wood;
        $finishModel = is_numeric($finish) ? \App\Models\Finish::find($finish) : $finish;

        $woodName = $woodModel?->name ?? '';
        $finishName = $finishModel?->color_name ?? '';

        $woodFee = 0.0;
        if (str_contains($woodName, 'Narra') || str_contains($woodName, 'Black Walnut')) {
            $woodFee = 2200.0;
        } elseif (str_contains($woodName, 'Mahogany') || str_contains($woodName, 'Teak')) {
            $woodFee = 1500.0;
        } elseif (str_contains($woodName, 'White Oak') || str_contains($woodName, 'Hard Maple')) {
            $woodFee = 800.0;
        }

        $finishFee = 0.0;
        if (str_contains($finishName, 'Espresso') || str_contains($finishName, 'Regal Mahogany') || str_contains($finishName, 'Charcoal')) {
            $finishFee = 900.0;
        } elseif (str_contains($finishName, 'Walnut') || str_contains($finishName, 'Honey') || str_contains($finishName, 'Driftwood')) {
            $finishFee = 500.0;
        }

        $dimensionFee = 0.0;
        if (preg_match('/(?:length|l)\s*[:=]?\s*(\d+)/i', $dimensions, $matches)) {
            $length = (int) $matches[1];
            if ($length > 210) {
                $dimensionFee = 2500.0;
            } elseif ($length > 160) {
                $dimensionFee = 1200.0;
            }
        } elseif (str_contains(strtolower($dimensions), 'grand') || str_contains(strtolower($dimensions), 'oversized')) {
            $dimensionFee = 2500.0;
        } elseif (str_contains(strtolower($dimensions), 'extended')) {
            $dimensionFee = 1200.0;
        }

        return $woodFee + $finishFee + $dimensionFee;
    }

    private function cleanDimensions(string $dimensions): string
    {
        $dimensions = strip_tags($dimensions);
        $dimensions = preg_replace('/\s+/', ' ', $dimensions);

        return trim($dimensions);
    }

    private function checkDeposit(
        string $status,
        float $deposit,
        float $total
    ): void {
        if (
            $status === 'In Production'
            && $deposit < ($total * 0.40)
        ) {
            $minRequired = number_format($total * 0.40, 2);
            throw ValidationException::withMessages([
                'deposit_paid' =>
                    "A minimum 40% deposit (₱{$minRequired}) is required before an order can enter production.",
            ]);
        }
    }
}
