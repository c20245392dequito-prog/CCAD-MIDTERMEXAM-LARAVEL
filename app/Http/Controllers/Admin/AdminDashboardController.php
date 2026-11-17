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

        $recentOrders = CustomOrder::with(['furnitureModel', 'woodType', 'finish', 'user', 'verifiedBy'])
            ->latest()
            ->take(6)
            ->get();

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
            'recentOrders' => $recentOrders,
        ]);
    }

    public function orders(Request $request): Response
    {
        $status = $request->query('status');
        $search = $request->query('search');

        $query = CustomOrder::with(['furnitureModel', 'woodType', 'finish', 'user', 'verifiedBy'])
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

        $this->service->verifyDeposit(
            $customOrder,
            (float) $validated['deposit_paid'],
            Auth::id()
        );

        return back()->with('success', "Deposit for Order #{$customOrder->id} has been verified and recorded.");
    }

    public function updateStatus(Request $request, CustomOrder $customOrder): RedirectResponse
    {
        $validated = $request->validate([
            'manufacturing_status' => 'required|string|in:Pending,In Production,Completed,Cancelled',
        ]);

        $this->service->updateStatus($customOrder, $validated['manufacturing_status']);

        return back()->with('success', "Order #{$customOrder->id} status updated to [{$validated['manufacturing_status']}].");
    }

    public function users(): Response
    {
        $users = User::withCount('customOrders')
            ->latest()
            ->paginate(15);

        return Inertia::render('admin/users', [
            'users' => $users,
        ]);
    }

    public function updateUserRole(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'role' => 'required|string|in:admin,staff,customer',
        ]);

        // Security safeguard: Administrator cannot demote their own account
        if ($user->id === Auth::id() && $validated['role'] !== 'admin') {
            return back()->with('error', 'You cannot change your own administrator role.');
        }

        $user->update(['role' => $validated['role']]);

        return back()->with('success', "Updated role for user '{$user->name}' to [{$validated['role']}].");
    }
}
