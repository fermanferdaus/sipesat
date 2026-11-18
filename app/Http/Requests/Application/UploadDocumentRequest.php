<?php

namespace App\Http\Requests\Application;

use App\Config\AppConfig;
use App\Http\Requests\BaseRequest;

class UploadDocumentRequest extends BaseRequest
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
            'document' => ['required', 'file', "max:{$maxSize}", "mimes:{$allowedTypes}"],
            'requirement_id' => ['nullable', 'integer', 'exists:service_requirements,id'],
        ];
    }
}
