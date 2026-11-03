<?php

namespace App\Http\Requests\Application;

use App\Config\AppConfig;
use App\Http\Requests\BaseRequest;

class CreateApplicationRequest extends BaseRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        $maxSize = AppConfig::getMaxUploadSizeKb();
        $allowedTypes = implode(',', AppConfig::getAllowedFileTypes());

        return [
            'service_code' => ['required', 'string', 'exists:services,code'],
            'form_data' => ['nullable', 'array'],
            'form_data.*' => ['nullable', 'string'],
            'documents' => ['nullable', 'array'],
            'documents.*' => ['nullable', 'file', "max:{$maxSize}", "mimes:{$allowedTypes}"],
        ];
    }
}
