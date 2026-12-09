<?php

return [
    'nik_encryption_key' => config('app.key'),
    'nik_hmac_key' => config('app.key'),
    'max_upload_size_kb' => 5120,
    'allowed_file_types' => ['pdf', 'jpg', 'jpeg', 'png'],
    'allowed_mime_types' => ['application/pdf', 'image/jpeg', 'image/png'],
    'registration_number_prefix' => 'SPS',
    'admin_seed' => [
        'name' => env('ADMIN_SEED_NAME', 'Administrator'),
        'email' => env('ADMIN_SEED_EMAIL', ''),
        'password' => env('ADMIN_SEED_PASSWORD', ''),
    ],
];
