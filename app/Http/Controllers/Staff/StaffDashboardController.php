<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\CustomOrder;
use App\Services\FurnitureOrderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StaffDashboardController extends Controller
{
    public function __construct(
        private FurnitureOrderService $service
    ) {}

    public function dashboard(): Response
    {
        $pendingOrders = CustomOrder::where('manufacturing_status', 'Pending')->count();
        $productionOrders = CustomOrder::where('manufacturing_status', 'In Production')->count();
        $completedOrders = CustomOrder::where('manufacturing_status', 'Completed')->count();
        $totalOrders = CustomOrder::count();

        $activeProduction = CustomOrder::where('manufacturing_status', 'In Production')
            ->with(['furnitureModel', 'woodType', 'finish', 'user'])
            ->latest()
            ->take(6)
            ->get();

        $awaitingProduction = CustomOrder::where('manufacturing_status', 'Pending')
            ->with(['furnitureModel', 'woodType', 'finish', 'user'])
            ->latest()
            ->take(6)
            ->get();

        $allOrders = CustomOrder::with(['furnitureModel', 'woodType', 'finish', 'user'])
            ->latest()
            ->get();

        return Inertia::render('staff/dashboard', [
            'pendingOrders' => $pendingOrders,
            'productionOrders' => $productionOrders,
            'completedOrders' => $completedOrders,
            'totalOrders' => $totalOrders,
            'activeProduction' => $activeProduction,
            'awaitingProduction' => $awaitingProduction,
            'allOrders' => $allOrders,
        ]);
    }

    public function queue(Request $request): Response
    {
        $statusFilter = $request->query('status');

        $query = CustomOrder::with(['furnitureModel', 'woodType', 'finish', 'user', 'verifiedBy'])
            ->latest();

        if ($statusFilter && in_array($statusFilter, ['Pending', 'In Production', 'Completed', 'Cancelled'], true)) {
            $query->where('manufacturing_status', $statusFilter);
        }

        $orders = $query->paginate(12)->withQueryString();

        return Inertia::render('staff/queue', [
            'orders' => $orders,
            'currentFilter' => $statusFilter ?? 'all',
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
            \Illuminate\Support\Facades\Auth::id()
        );

        $statusLabel = $updatedOrder->manufacturing_status === 'In Production'
            ? 'Still on Customization'
            : $updatedOrder->manufacturing_status;

        return back()->with('success', "Deposit for Order #{$customOrder->id} verified! Order status is now [{$statusLabel}].");
    }

    public function updateStatus(Request $request, CustomOrder $customOrder): RedirectResponse
    {
        $validated = $request->validate([
            'manufacturing_status' => 'required|string|in:Pending,In Production,Completed,Cancelled',
        ]);

        $this->service->updateStatus($customOrder, $validated['manufacturing_status']);

        return back()->with('success', "Order #{$customOrder->id} status updated to [{$validated['manufacturing_status']}].");
    }
}
