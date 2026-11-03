<?php

namespace App\Http\Middleware;

use App\Exceptions\ForbiddenException;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            abort(401);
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
