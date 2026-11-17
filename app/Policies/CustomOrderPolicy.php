<?php

namespace App\Policies;

use App\Models\CustomOrder;
use App\Models\User;

class CustomOrderPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, CustomOrder $order): bool
    {
        if (in_array($user->role, ['admin', 'staff'], true)) {
            return true;
        }

        // Customer can only view their own order
        return $order->user_id === $user->id
            || strtolower(trim($order->contact_email)) === strtolower(trim($user->email));
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, CustomOrder $order): bool
    {
        return in_array($user->role, ['admin', 'staff'], true);
    }

    /**
     * Determine whether the user can verify deposits.
     */
    public function verifyDeposit(User $user, CustomOrder $order): bool
    {
        return $user->role === 'admin';
    }

    /**
     * Determine whether the user can update manufacturing progress.
     */
    public function updateStatus(User $user, CustomOrder $order): bool
    {
        return in_array($user->role, ['admin', 'staff'], true);
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, CustomOrder $order): bool
    {
        return $user->role === 'admin';
    }
}
