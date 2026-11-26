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
        // Admin registration is strictly prohibited
        if (! in_array($role, ['customer', 'staff'], true)) {
            $role = 'customer';
        }

        return Inertia::render('auth/login', [
            'initialTab' => 'register',
            'initialRole' => $role,
        ]);
    }

    /**
     * Handle an incoming registration request (Customers and Workshop Staff only).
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
            'staff_key' => 'nullable|string',
        ]);

        $requestedRole = $request->input('role', 'customer');

        // Strictly prevent public creation of Administrator accounts
        if ($requestedRole === 'admin') {
            throw ValidationException::withMessages([
                'role' => 'Administrator accounts cannot be registered publicly. They must be provisioned via administrative governance.',
            ]);
        }

        // Workshop Staff requires authorized passcode
        if ($requestedRole === 'staff') {
            $staffKey = env('STAFF_REGISTRATION_KEY', 'WOODCRAFT-STAFF-2026');
            if (trim((string) $request->input('staff_key')) !== $staffKey) {
                throw ValidationException::withMessages([
                    'staff_key' => 'Invalid Production Staff Passcode. Please provide the authorized workshop passcode (Demo: WOODCRAFT-STAFF-2026).',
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

        if ($user->role === 'staff') {
            return redirect()->intended(route('staff.dashboard', absolute: false))
                ->with('success', 'Production Staff account registered successfully!');
        }

        return redirect()->intended(route('dashboard', absolute: false))
            ->with('success', 'Welcome to WOODCRAFT! Your customer account has been created.');
    }
}
