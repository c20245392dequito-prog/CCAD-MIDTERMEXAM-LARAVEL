<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$roles
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            if ($request->is('admin/*', 'staff/*', 'management/*')) {
                return redirect()->guest(route('management.login'));
            }

            return redirect()->guest(route('customer.login'));
        }

        if (! in_array($user->role, $roles, true)) {
            if ($request->expectsJson()) {
                abort(403, 'You do not have permission to access this area.');
            }

            return match ($user->role) {
                'admin' => redirect()->route('admin.dashboard')
                    ->with('error', 'You do not have permission to access that area.'),
                'staff' => redirect()->route('staff.dashboard')
                    ->with('error', 'You do not have permission to access that area.'),
                default => redirect()->route('customer.dashboard')
                    ->with('error', 'You do not have permission to access that area.'),
            };
        }

        return $next($request);
    }
}
