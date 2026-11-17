<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class ManagementAuthController extends Controller
{
    public function showLogin(): Response
    {
        return Inertia::render('auth/management-login', [
            'status' => session('status'),
        ]);
    }

    public function login(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $user = Auth::user();

        // Enforce role boundary: Only Administrator and Production Staff can access Management
        if (! in_array($user->role, ['admin', 'staff'], true)) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('customer.login')->withErrors([
                'email' => 'Customer accounts cannot access the Management Portal. Please use the Customer Login.',
            ]);
        }

        $request->session()->regenerate();

        if ($user->role === 'admin') {
            return redirect()->intended(route('admin.dashboard'));
        }

        return redirect()->intended(route('staff.dashboard'));
    }
}
