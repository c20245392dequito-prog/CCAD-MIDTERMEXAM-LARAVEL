<?php

use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\FinishManagementController;
use App\Http\Controllers\Admin\FurnitureModelManagementController;
use App\Http\Controllers\Admin\WoodTypeManagementController;
use App\Http\Controllers\Customer\CustomerPortalController;
use App\Http\Controllers\Staff\StaffDashboardController;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

// Root Landing & Portal Director
Route::get('/', function () {
    if (Auth::check()) {
        $user = Auth::user();
        if ($user->role === 'admin') {
            return redirect()->route('admin.dashboard');
        }
        if ($user->role === 'staff') {
            if ($user->approval_status === 'approved') {
                return redirect()->route('staff.dashboard');
            }
            Auth::logout();
            return redirect()->route('login')->with('error', 'Your staff account is pending administrator approval.');
        }

        return redirect()->route('customer.dashboard');
    }

    return redirect()->route('login');
})->name('home');

// Universal Dashboard Resolver
Route::get('/dashboard', function () {
    $user = Auth::user();

    if ($user->role === 'admin') {
        return app(AdminDashboardController::class)->dashboard();
    }
    if ($user->role === 'staff') {
        if ($user->approval_status !== 'approved') {
            Auth::logout();
            return redirect()->route('login')->with('error', 'Your staff account is pending administrator approval.');
        }
        return app(StaffDashboardController::class)->dashboard();
    }

    return app(CustomerPortalController::class)->dashboard();
})->middleware(['auth'])->name('dashboard');

// Customer Portal (Accessible to Customers)
Route::middleware(['auth', 'role:customer'])->prefix('customer')->name('customer.')->group(function () {
    Route::get('/dashboard', [CustomerPortalController::class, 'dashboard'])->name('dashboard');
    Route::get('/furniture', [CustomerPortalController::class, 'catalog'])->name('furniture');
    Route::get('/customize', [CustomerPortalController::class, 'customize'])->name('customize');
    Route::post('/orders', [CustomerPortalController::class, 'storeOrder'])->name('orders.store');
    Route::get('/orders', [CustomerPortalController::class, 'myOrders'])->name('orders');
    Route::get('/orders/{customOrder}/track', [CustomerPortalController::class, 'track'])->name('orders.track');
    Route::patch('/orders/{customOrder}/cancel', [CustomerPortalController::class, 'cancelOrder'])->name('orders.cancel');
    Route::patch('/orders/{customOrder}/deposit', [CustomerPortalController::class, 'updateDeposit'])->name('orders.deposit');
});

// Production Staff Portal (Accessible to Staff and Admin)
Route::middleware(['auth', 'role:staff,admin'])->prefix('staff')->name('staff.')->group(function () {
    Route::get('/dashboard', [StaffDashboardController::class, 'dashboard'])->name('dashboard');
    Route::get('/orders', [StaffDashboardController::class, 'queue'])->name('orders');
    Route::patch('/orders/{customOrder}/deposit', [StaffDashboardController::class, 'verifyDeposit'])->name('orders.deposit');
    Route::patch('/orders/{customOrder}/status', [StaffDashboardController::class, 'updateStatus'])->name('orders.status');
    Route::post('/orders/{customOrder}/payment', [StaffDashboardController::class, 'collectPayment'])->name('orders.payment');
    Route::patch('/orders/{customOrder}/deliver', [StaffDashboardController::class, 'markDelivered'])->name('orders.deliver');
});

// Administrator Management Portal (Strictly Admin Only)
Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [AdminDashboardController::class, 'dashboard'])->name('dashboard');
    Route::get('/orders', [AdminDashboardController::class, 'orders'])->name('orders');
    Route::patch('/orders/{customOrder}/deposit', [AdminDashboardController::class, 'verifyDeposit'])->name('orders.deposit');
    Route::patch('/orders/{customOrder}/status', [AdminDashboardController::class, 'updateStatus'])->name('orders.status');
    Route::post('/orders/{customOrder}/payment', [AdminDashboardController::class, 'collectPayment'])->name('orders.payment');
    Route::patch('/orders/{customOrder}/deliver', [AdminDashboardController::class, 'markDelivered'])->name('orders.deliver');

    // Furniture Models Management
    Route::get('/furniture-models', [FurnitureModelManagementController::class, 'index'])->name('furniture-models.index');
    Route::post('/furniture-models', [FurnitureModelManagementController::class, 'store'])->name('furniture-models.store');
    Route::put('/furniture-models/{furnitureModel}', [FurnitureModelManagementController::class, 'update'])->name('furniture-models.update');
    Route::delete('/furniture-models/{furnitureModel}', [FurnitureModelManagementController::class, 'destroy'])->name('furniture-models.destroy');

    // Wood Types Management
    Route::get('/wood-types', [WoodTypeManagementController::class, 'index'])->name('wood-types.index');
    Route::post('/wood-types', [WoodTypeManagementController::class, 'store'])->name('wood-types.store');
    Route::put('/wood-types/{woodType}', [WoodTypeManagementController::class, 'update'])->name('wood-types.update');
    Route::delete('/wood-types/{woodType}', [WoodTypeManagementController::class, 'destroy'])->name('wood-types.destroy');

    // Finishes Management
    Route::get('/finishes', [FinishManagementController::class, 'index'])->name('finishes.index');
    Route::post('/finishes', [FinishManagementController::class, 'store'])->name('finishes.store');
    Route::put('/finishes/{finish}', [FinishManagementController::class, 'update'])->name('finishes.update');
    Route::delete('/finishes/{finish}', [FinishManagementController::class, 'destroy'])->name('finishes.destroy');

    // User Management
    Route::get('/users', [AdminDashboardController::class, 'users'])->name('users.index');
    Route::patch('/users/{user}/role', [AdminDashboardController::class, 'updateUserRole'])->name('users.role');
    Route::patch('/users/{user}/approve', [AdminDashboardController::class, 'approveStaff'])->name('users.approve');
    Route::patch('/users/{user}/cancel', [AdminDashboardController::class, 'cancelStaff'])->name('users.cancel');
});

// Backward-Compatibility Aliases
Route::redirect('/custom-orders', '/dashboard')->name('custom-orders.index');
Route::redirect('/furniture-models', '/dashboard')->name('furniture-models.index');

// Authentication & Settings routes
require __DIR__ . '/auth.php';
require __DIR__ . '/settings.php';
