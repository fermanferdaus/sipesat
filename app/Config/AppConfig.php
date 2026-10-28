<?php

namespace App\Config;

class AppConfig
{
    public static function getAppName(): string
    {
        return (string) config('app.name');
    }

    public static function getAppUrl(): string
    {
        return (string) config('app.url');
    }

    public static function getAppEnv(): string
    {
        return (string) config('app.env', 'production');
    }

    public static function isDebug(): bool
    {
        return (bool) config('app.debug');
    }
}
