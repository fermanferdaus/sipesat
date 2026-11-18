<?php

namespace App\Http\Middleware;

use App\Exceptions\ForbiddenException;
use App\Exceptions\UnauthorizedException;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            abort(401);
        }

        if (! $user->isActive()) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            if ($request->expectsJson() || $request->is('api/*')) {
                throw new UnauthorizedException('Akun Anda telah dinonaktifkan.');
            }

            return redirect()->route('login')->with('flash', [
                'type' => 'error',
                'message' => 'Akun Anda telah dinonaktifkan atau ditangguhkan.',
            ]);
        }

        if (! in_array($user->role->code, $roles, true)) {
            if ($request->expectsJson() || $request->is('api/*')) {
                throw new ForbiddenException('Anda tidak memiliki izin untuk mengakses sumber daya ini.');
            }
            abort(403);
        }

        return $next($request);
    }
}
