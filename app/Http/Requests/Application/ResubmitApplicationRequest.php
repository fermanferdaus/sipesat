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

    /** @return array<string, string> */
    public function attributes(): array
    {
        $attributes = [];
        $application = $this->route('application');

        if (! $application instanceof Application) {
            return $attributes;
        }

        $service = $application->service;
        $service->loadMissing(['formFields', 'requirements']);

        foreach ($service->formFields as $field) {
            $attributes["form_data.{$field->field_key}"] = $field->label;
        }

        foreach ($service->requirements as $requirement) {
            if ($requirement->is_online_upload) {
                $attributes["documents.{$requirement->id}"] = "berkas {$requirement->label}";
            }
        }

        return $attributes;
    }
}
