<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CustomOrder;
use App\Models\FurnitureModel;
use App\Models\User;
use App\Services\FurnitureOrderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function __construct(
        private FurnitureOrderService $service
    ) {}

    public function dashboard(): Response
    {
        $totalOrders = CustomOrder::count();
        $pendingOrders = CustomOrder::where('manufacturing_status', 'Pending')->count();
        $productionOrders = CustomOrder::where('manufacturing_status', 'In Production')->count();
        $completedOrders = CustomOrder::where('manufacturing_status', 'Completed')->count();
        $totalFurniture = FurnitureModel::count();

        $totalRevenue = (float) CustomOrder::sum('total_price');
        $totalDeposits = (float) CustomOrder::sum('deposit_paid');

        $totalCustomers = User::where('role', 'customer')->count();
        $totalStaff = User::where('role', 'staff')->count();
        $pendingStaffCount = User::where('role', 'staff')->where('approval_status', 'pending')->count();

        $recentOrders = CustomOrder::with(['furnitureModel', 'woodType', 'finish', 'user', 'verifiedBy'])
            ->latest()
            ->take(6)
            ->get();

        $allOrders = CustomOrder::with(['furnitureModel', 'woodType', 'finish', 'user', 'verifiedBy'])
            ->latest()
            ->get();

        $allFurnitureModels = FurnitureModel::withCount('customOrders')
            ->latest()
            ->get();

        $allCustomers = User::where('role', 'customer')
            ->withCount('customOrders')
            ->latest()
            ->get(['id', 'name', 'email', 'role', 'approval_status', 'created_at']);

        $allStaff = User::where('role', 'staff')
            ->latest()
            ->get(['id', 'name', 'email', 'role', 'approval_status', 'created_at']);

        return Inertia::render('admin/dashboard', [
            'totalOrders' => $totalOrders,
            'pendingOrders' => $pendingOrders,
            'productionOrders' => $productionOrders,
            'completedOrders' => $completedOrders,
            'totalFurniture' => $totalFurniture,
            'totalRevenue' => $totalRevenue,
            'totalDeposits' => $totalDeposits,
            'totalCustomers' => $totalCustomers,
            'totalStaff' => $totalStaff,
            'pendingStaffCount' => $pendingStaffCount,
            'recentOrders' => $recentOrders,
            'allOrders' => $allOrders,
            'allFurnitureModels' => $allFurnitureModels,
            'allCustomers' => $allCustomers,
            'allStaff' => $allStaff,
        ]);
    }

    public function orders(Request $request): Response
    {
        $status = $request->query('status');
        $search = $request->query('search');

        $query = CustomOrder::with(['furnitureModel', 'woodType', 'finish', 'user', 'verifiedBy', 'payments.recordedBy'])
            ->latest();

        if ($status && in_array($status, ['Pending', 'In Production', 'Completed', 'Cancelled'], true)) {
            $query->where('manufacturing_status', $status);
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('client_name', 'like', "%{$search}%")
                    ->orWhere('contact_email', 'like', "%{$search}%")
                    ->orWhere('id', 'like', "%{$search}%");
            });
        }

        $orders = $query->paginate(10)->withQueryString();

        return Inertia::render('admin/orders', [
            'orders' => $orders,
            'currentStatus' => $status ?? 'all',
            'searchQuery' => $search ?? '',
        ]);
    }

    public function verifyDeposit(Request $request, CustomOrder $customOrder): RedirectResponse
    {
        $validated = $request->validate([
            'deposit_paid' => 'required|numeric|min:0',
        ]);

        $updatedOrder = $this->service->verifyDeposit(
            $customOrder,
            (float) $validated['deposit_paid'],
            Auth::id()
        );

        $statusLabel = $updatedOrder->manufacturing_status === 'In Production'
            ? 'Still on Customization'
            : $updatedOrder->manufacturing_status;

        return back()->with('success', "Deposit for Order #{$customOrder->id} verified! Order status is now [{$statusLabel}].");
    }

    public function updateStatus(Request $request, CustomOrder $customOrder): RedirectResponse
    {
        $validated = $request->validate([
            'manufacturing_status' => 'required|string|in:Pending,In Production,Completed,Cancelled,Delivered',
        ]);

        $this->service->updateStatus($customOrder, $validated['manufacturing_status']);

        return back()->with('success', "Order #{$customOrder->id} status updated to [{$validated['manufacturing_status']}].");
    }

    public function collectPayment(Request $request, CustomOrder $customOrder): RedirectResponse
    {
        $validated = $request->validate([
            'amount'           => 'required|numeric|min:0.01',
            'payment_method'   => 'required|string|max:100',
            'reference_notes'  => 'nullable|string|max:500',
        ]);

        $this->service->collectPayment(
            $customOrder,
            (float) $validated['amount'],
            $validated['payment_method'],
            $validated['reference_notes'] ?? null,
            Auth::id()
        );

        return back()->with('success', "Payment of ₱" . number_format($validated['amount'], 2) . " recorded for Order #{$customOrder->id}.");
    }

    public function markDelivered(Request $request, CustomOrder $customOrder): RedirectResponse
    {
        $this->service->markDelivered($customOrder);

        return back()->with('success', "Order #{$customOrder->id} has been marked as Delivered.");
    }

    public function users(): Response
    {
        $users = User::withCount('customOrders')
            ->latest()
            ->paginate(15);

        $pendingStaff = User::where('role', 'staff')
            ->where('approval_status', 'pending')
            ->latest()
            ->get();

        return Inertia::render('admin/users', [
            'users' => $users,
            'pendingStaff' => $pendingStaff,
        ]);
    }

    public function approveStaff(Request $request, User $user): RedirectResponse
    {
        if ($user->role !== 'staff') {
            return back()->with('error', 'User is not a staff member.');
        }

        $user->update(['approval_status' => 'approved']);

        return back()->with('success', "Workshop Staff account for '{$user->name}' ({$user->email}) has been APPROVED and activated.");
    }

    public function cancelStaff(Request $request, User $user): RedirectResponse
    {
        if ($user->id === Auth::id()) {
            return back()->with('error', 'You cannot cancel your own account.');
        }

        $userName = $user->name;
        $userEmail = $user->email;

        $user->update(['approval_status' => 'rejected']);

        return back()->with('success', "Staff account application for '{$userName}' ({$userEmail}) has been CANCELLED.");
    }

    public function updateUserRole(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'role' => 'required|string|in:admin,staff,customer',
            'approval_status' => 'nullable|string|in:pending,approved,rejected',
        ]);

        // Security safeguard: Administrator cannot demote their own account
        if ($user->id === Auth::id() && $validated['role'] !== 'admin') {
            return back()->with('error', 'You cannot change your own administrator role.');
        }

        $updateData = ['role' => $validated['role']];
        if (isset($validated['approval_status'])) {
            $updateData['approval_status'] = $validated['approval_status'];
        } elseif ($validated['role'] === 'customer' || $validated['role'] === 'admin') {
            $updateData['approval_status'] = 'approved';
        }

        $user->update($updateData);
        $user->refresh();

        return back()->with('success', "Updated user '{$user->name}' to role [{$user->role}] with status [{$user->approval_status}].");
    }
}
