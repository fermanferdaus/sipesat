<?php

namespace App\Http\Middleware;

use App\Support\PortalContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsurePortalChannel
{
    public function handle(Request $request, Closure $next, string $channel): Response
    {
        $isInternal = PortalContext::isInternal($request);

        if ($channel === 'internal' && ! $isInternal) {
            abort(404);
        }

        if ($channel === 'public' && $isInternal) {
            abort(404);
        }

        return $next($request);
    }
}
