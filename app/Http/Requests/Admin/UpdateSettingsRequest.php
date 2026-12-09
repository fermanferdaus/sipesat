<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\BaseRequest;

class UpdateSettingsRequest extends BaseRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'site_name' => ['required', 'string', 'max:100'],
            'site_description' => ['nullable', 'string', 'max:500'],
            'contact_address' => ['nullable', 'string', 'max:500'],
            'contact_phone' => ['nullable', 'string', 'max:100'],
            'contact_email' => ['nullable', 'email', 'max:150'],
            'contact_hours' => ['nullable', 'string', 'max:200'],
            'max_upload_size_mb' => ['nullable', 'integer', 'min:1', 'max:20'],
            'allowed_file_types' => ['nullable', 'string', 'max:200'],
            'faqs' => ['nullable', 'string'],
            'privacy_policy' => ['nullable', 'string', 'max:3000'],
            'footer_note' => ['nullable', 'string', 'max:300'],
        ];
    }
}
