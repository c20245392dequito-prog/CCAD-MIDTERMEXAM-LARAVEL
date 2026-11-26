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
        // Admin registration is strictly prohibited (must be assigned by existing admin or CLI)
        if (! in_array($role, ['customer', 'staff'], true)) {
            $role = 'customer';
        }

        return Inertia::render('auth/login', [
            'initialTab' => 'register',
            'initialRole' => $role,
        ]);
    }

    /**
     * Handle an incoming registration request (Customers and Workshop Staff).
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
        ]);

        $requestedRole = $request->input('role', 'customer');

        // Strictly prevent public creation of Administrator accounts
        if ($requestedRole === 'admin') {
            throw ValidationException::withMessages([
                'role' => 'Administrator accounts cannot be registered publicly. They must be provisioned via administrative governance.',
            ]);
        }

        // Assign selected role (Staff or Customer)
        $assignedRole = ($requestedRole === 'staff') ? 'staff' : 'customer';
        $approvalStatus = ($assignedRole === 'staff') ? 'pending' : 'approved';

        $user = User::create([
            'name' => $request->name,
            'email' => strtolower(trim($request->email)),
            'password' => Hash::make($request->password),
            'role' => $assignedRole,
            'approval_status' => $approvalStatus,
        ]);

        event(new Registered($user));

        // Workshop Staff accounts require Administrator approval before first login
        if ($user->role === 'staff') {
            return redirect()->route('login', ['role' => 'staff'])
                ->with('success', 'Staff account registered successfully! Your account is currently pending Administrator approval. You will be able to log in once an administrator reviews and approves your account.');
        }

        Auth::login($user);

        return redirect()->intended(route('dashboard', absolute: false))
            ->with('success', 'Welcome to WOODCRAFT! Your account has been created.');
    }
}
