<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class AuthenticatedSessionController extends Controller
{
    /**
     * Show the unified login / authentication page.
     */
    public function create(Request $request): Response
    {
        return Inertia::render('auth/login', [
            'status' => $request->session()->get('status'),
            'canResetPassword' => true,
            'initialTab' => $request->query('tab', 'login'),
            'initialRole' => $request->query('role', 'customer'),
        ]);
    }

    /**
     * Handle an incoming authentication request for any role.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        $user = Auth::user();

        // Intelligently route each user role to their proper dashboard
        if ($user->role === 'admin') {
            return redirect()->intended(route('admin.dashboard', absolute: false));
        }

        if ($user->role === 'staff') {
            return redirect()->intended(route('staff.dashboard', absolute: false));
        }

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): HttpResponse
    {
        $recaller = Auth::getRecallerName();

        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        // For Inertia SPA requests, issue a full location navigation to flush client-side history state
        if ($request->header('X-Inertia')) {
            return Inertia::location(route('login'))
                ->withCookie(cookie()->forget($recaller));
        }

        return redirect('/')
            ->withCookie(cookie()->forget($recaller));
    }
}
