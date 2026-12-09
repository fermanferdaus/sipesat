<?php

namespace App\Http\Requests\Application;

use App\Config\AppConfig;
use App\Http\Requests\BaseRequest;
use App\Models\Application;

class ResubmitApplicationRequest extends BaseRequest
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

        $application = $this->route('application');
        $effectiveMaxSize = $application instanceof Application
            ? max($maxSize, (int) ($application->service->requirements()->max('max_file_size_kb') ?? 0))
            : $maxSize;

        return [
            'form_data' => ['nullable', 'array'],
            'form_data.*' => ['nullable', 'string', 'max:2000'],
            'documents' => ['nullable', 'array'],
            'documents.*' => ['nullable', 'file', "max:{$effectiveMaxSize}", "mimes:{$allowedTypes}"],
        ];
    }
}
