<?php

namespace App\Config;

use App\Models\SiteSetting;
use Illuminate\Support\Facades\Schema;
use Throwable;

class AppConfig
{
    public static function getAppName(): string
    {
        return (string) config('app.name');
    }

    public static function getAppEnv(): string
    {
        return (string) config('app.env', 'production');
    }

    public static function getNikHmacKey(): string
    {
        return (string) config('sipesat.nik_hmac_key');
    }

    public static function getMaxUploadSizeKb(): int
    {
        $configuredMb = self::getSiteSettingValue('max_upload_size_mb');
        if (is_numeric($configuredMb) && (int) $configuredMb > 0) {
            return (int) $configuredMb * 1024;
        }

        return (int) config('sipesat.max_upload_size_kb', 5120);
    }

    /** @return array<int, string> */
    public static function getAllowedFileTypes(): array
    {
        $configuredTypes = self::getSiteSettingValue('allowed_file_types');
        if (is_string($configuredTypes) && trim($configuredTypes) !== '') {
            $parsed = self::normalizeFileTypes($configuredTypes);
            if ($parsed !== []) {
                return $parsed;
            }
        }

        return self::normalizeFileTypes((array) config('sipesat.allowed_file_types', ['pdf', 'jpg', 'jpeg', 'png']));
    }

    /** @param array<int, string>|string $rawTypes
     *  @return array<int, string> */
    public static function normalizeFileTypes(array|string $rawTypes): array
    {
        $items = is_string($rawTypes) ? explode(',', $rawTypes) : $rawTypes;

        return array_values(array_unique(array_filter(array_map(
            fn (string $type): string => ltrim(strtolower(trim($type)), '.'),
            $items,
        ))));
    }

    private static function getSiteSettingValue(string $key): ?string
    {
        try {
            if (! Schema::hasTable('site_settings')) {
                return null;
            }

            return SiteSetting::getValue($key);
        } catch (Throwable) {
            return null;
        }
    }

    public static function getRegistrationNumberPrefix(): string
    {
        return (string) config('sipesat.registration_number_prefix', 'SPS');
    }

    public static function getMidtransServerKey(): string
    {
        return (string) config('services.midtrans.server_key', '');
    }

    public static function getMidtransClientKey(): string
    {
        return (string) config('services.midtrans.client_key', '');
    }

    public static function isMidtransSandbox(): bool
    {
        return (bool) config('services.midtrans.is_sandbox', true);
    }

    public static function getMidtransBaseUrl(): string
    {
        $configured = rtrim((string) config('services.midtrans.base_url', ''), '/');
        if ($configured !== '') {
            return $configured;
        }

        return self::isMidtransSandbox()
            ? 'https://api.sandbox.midtrans.com'
            : 'https://api.midtrans.com';
    }
}
