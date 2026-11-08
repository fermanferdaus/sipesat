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

    public static function getNikEncryptionKey(): string
    {
        return (string) config('sipesat.nik_encryption_key');
    }

    public static function getNikHmacKey(): string
    {
        return (string) config('sipesat.nik_hmac_key');
    }

    public static function getMaxUploadSizeKb(): int
    {
        return (int) config('sipesat.max_upload_size_kb', 5120);
    }

    public static function getAllowedFileTypes(): array
    {
        return (array) config('sipesat.allowed_file_types', ['pdf', 'jpg', 'jpeg', 'png']);
    }

    public static function getMaxUploadSizeMb(): int
    {
        return (int) ceil(static::getMaxUploadSizeKb() / 1024);
    }

    public static function getGoogleClientId(): string
    {
        return (string) config('services.google.client_id');
    }

    public static function getGoogleClientSecret(): string
    {
        return (string) config('services.google.client_secret');
    }

    public static function getGoogleRedirectUrl(): string
    {
        return (string) config('services.google.redirect');
    }

    public static function getRegistrationNumberPrefix(): string
    {
        return (string) config('sipesat.registration_number_prefix', 'SPS');
    }
}
