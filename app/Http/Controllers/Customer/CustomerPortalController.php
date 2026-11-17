<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCustomOrderRequest;
use App\Models\CustomOrder;
use App\Models\Finish;
use App\Models\FurnitureModel;
use App\Models\WoodType;
use App\Services\FurnitureOrderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class CustomerPortalController extends Controller
{
    public function __construct(
        private FurnitureOrderService $service
    ) {}

    public function dashboard(): Response
    {
        $user = Auth::user();

        $ordersQuery = CustomOrder::where(function ($query) use ($user) {
            $query->where('user_id', $user->id)
                ->orWhere('contact_email', strtolower(trim($user->email)));
        });

        $totalOrders = (clone $ordersQuery)->count();
        $pendingOrders = (clone $ordersQuery)->where('manufacturing_status', 'Pending')->count();
        $productionOrders = (clone $ordersQuery)->where('manufacturing_status', 'In Production')->count();
        $completedOrders = (clone $ordersQuery)->where('manufacturing_status', 'Completed')->count();

        $recentOrders = (clone $ordersQuery)
            ->with(['furnitureModel', 'woodType', 'finish'])
            ->latest()
            ->take(5)
            ->get();

        $featuredModels = FurnitureModel::latest()->take(3)->get();

        return Inertia::render('customer/dashboard', [
            'totalOrders' => $totalOrders,
            'pendingOrders' => $pendingOrders,
            'productionOrders' => $productionOrders,
            'completedOrders' => $completedOrders,
            'recentOrders' => $recentOrders,
            'featuredModels' => $featuredModels,
        ]);
    }

    public function catalog(): Response
    {
        return Inertia::render('customer/catalog', [
            'furnitureModels' => FurnitureModel::latest()->paginate(9),
            'woodTypes' => WoodType::all(),
            'finishes' => Finish::all(),
        ]);
    }

    public function customize(Request $request): Response
    {
        $selectedModelId = $request->query('model_id');

        return Inertia::render('customer/customize', [
            'furnitureModels' => FurnitureModel::all(),
            'woodTypes' => WoodType::all(),
            'finishes' => Finish::all(),
            'preselectedModelId' => $selectedModelId ? (int) $selectedModelId : null,
            'user' => [
                'name' => Auth::user()->name,
                'email' => Auth::user()->email,
            ],
        ]);
    }

    public function storeOrder(StoreCustomOrderRequest $request): RedirectResponse
    {
        $order = $this->service->createOrder(
            $request->validated(),
            Auth::id()
        );

        return redirect()
            ->route('customer.orders.track', $order->id)
            ->with('success', "Order #{$order->id} placed successfully! Please check your order details and deposit requirement.");
    }

    public function myOrders(): Response
    {
        $user = Auth::user();

        $orders = CustomOrder::where(function ($query) use ($user) {
            $query->where('user_id', $user->id)
                ->orWhere('contact_email', strtolower(trim($user->email)));
        })
            ->with(['furnitureModel', 'woodType', 'finish'])
            ->latest()
            ->paginate(10);

        return Inertia::render('customer/orders', [
            'orders' => $orders,
        ]);
    }

    public function track(CustomOrder $customOrder): Response
    {
        $user = Auth::user();

        // Customer can only view their own order
        if ($user->role === 'customer') {
            if ($customOrder->user_id !== $user->id && strtolower(trim($customOrder->contact_email)) !== strtolower(trim($user->email))) {
                abort(403, 'Unauthorized access to this custom order.');
            }
        }

        $customOrder->load(['furnitureModel', 'woodType', 'finish', 'verifiedBy']);

        return Inertia::render('customer/track', [
            'order' => $customOrder,
        ]);
    }
}
