<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureProfileComplete
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->isMasyarakat() && ! $user->hasCompleteProfile()) {
            if (! $request->routeIs('profile.*')) {
                return redirect()->route('profile.edit')->with('flash', [
                    'type' => 'warning',
                    'message' => 'Lengkapi profil Anda terlebih dahulu sebelum mengajukan permohonan.',
                ]);
            }
        }

        return $next($request);
    }
}
