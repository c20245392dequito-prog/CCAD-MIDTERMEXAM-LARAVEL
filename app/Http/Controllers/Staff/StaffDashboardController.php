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

        $query = CustomOrder::with(['furnitureModel', 'woodType', 'finish', 'user', 'verifiedBy', 'payments.recordedBy'])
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
            \Illuminate\Support\Facades\Auth::id()
        );

        return back()->with('success', "Payment of ₱" . number_format($validated['amount'], 2) . " recorded for Order #{$customOrder->id}.");
    }

    public function markDelivered(Request $request, CustomOrder $customOrder): RedirectResponse
    {
        $this->service->markDelivered($customOrder);

        return back()->with('success', "Order #{$customOrder->id} has been marked as Delivered.");
    }
}