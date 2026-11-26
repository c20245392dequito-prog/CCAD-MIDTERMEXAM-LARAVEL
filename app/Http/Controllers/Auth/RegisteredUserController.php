<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Show the registration page with role-specific tab / state.
     */
    public function create(Request $request): Response
    {
        $role = $request->query('role', 'customer');
        if (! in_array($role, ['customer', 'staff', 'admin'], true)) {
            $role = 'customer';
        }

        return Inertia::render('auth/login', [
            'initialTab' => 'register',
            'initialRole' => $role,
        ]);
    }

    /**
     * Handle an incoming registration request with role support.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'role' => 'nullable|string|in:customer,staff,admin',
            'admin_key' => 'nullable|string',
            'staff_key' => 'nullable|string',
        ]);

        $requestedRole = $request->input('role', 'customer');

        // Verify security keys for elevated roles to prevent unauthorized privilege escalation
        if ($requestedRole === 'admin') {
            $masterKey = env('ADMIN_REGISTRATION_KEY', 'WOODCRAFT-ADMIN-2026');
            if (trim((string) $request->input('admin_key')) !== $masterKey) {
                throw ValidationException::withMessages([
                    'admin_key' => 'Invalid Master Admin Security Key. Please provide the authorized key (Demo: WOODCRAFT-ADMIN-2026).',
                ]);
            }
        } elseif ($requestedRole === 'staff') {
            $staffKey = env('STAFF_REGISTRATION_KEY', 'WOODCRAFT-STAFF-2026');
            if (trim((string) $request->input('staff_key')) !== $staffKey) {
                throw ValidationException::withMessages([
                    'staff_key' => 'Invalid Production Staff Passcode. Please provide the workshop passcode (Demo: WOODCRAFT-STAFF-2026).',
                ]);
            }
        } else {
            $requestedRole = 'customer';
        }

        $user = User::create([
            'name' => $request->name,
            'email' => strtolower(trim($request->email)),
            'password' => Hash::make($request->password),
            'role' => $requestedRole,
        ]);

        event(new Registered($user));

        Auth::login($user);

        if ($user->role === 'admin') {
            return redirect()->intended(route('admin.dashboard', absolute: false))
                ->with('success', 'Administrator account registered successfully!');
        }

        if ($user->role === 'staff') {
            return redirect()->intended(route('staff.dashboard', absolute: false))
                ->with('success', 'Production Staff account registered successfully!');
        }

        return redirect()->intended(route('dashboard', absolute: false))
            ->with('success', 'Welcome to WOODCRAFT! Your customer account has been created.');
    }
}
