<?php

namespace App\Support;

use Illuminate\Http\Request;

class PortalContext
{
    public static function isInternal(Request $request): bool
    {
        $serverChannel = $request->server('SIPESAT_PORTAL');
        if ($serverChannel === 'internal') {
            return true;
        }
        if ($serverChannel === 'public') {
            return false;
        }

        $internalPort = (int) config('app.internal_port', 8001);
        if ($internalPort > 0 && (int) $request->getPort() === $internalPort) {
            return true;
        }

        $internalDomain = (string) config('app.internal_domain', '');

        return $internalDomain !== '' && $request->getHost() === $internalDomain;
    }

    public static function internalUrl(Request $request, string $path = '/'): string
    {
        $scheme = $request->getScheme();
        $host = $request->getHost();
        $port = (int) config('app.internal_port', 8001);
        $normalizedPath = '/'.ltrim($path, '/');

        return "{$scheme}://{$host}:{$port}{$normalizedPath}";
    }
}
