<?php

namespace App\Http\Requests\Application;

use App\Config\AppConfig;
use App\Http\Requests\BaseRequest;
use App\Models\Service;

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

        $rules = [
            'service_code' => ['required', 'string', 'exists:services,code'],
            'form_data' => ['nullable', 'array'],
            'form_data.*' => ['nullable', 'string'],
            'documents' => ['nullable', 'array'],
            'documents.*' => ['nullable', 'file', "max:{$maxSize}", "mimes:{$allowedTypes}"],
        ];

        $serviceCode = $this->input('service_code');
        if (is_string($serviceCode) && $serviceCode !== '') {
            $service = Service::where('code', $serviceCode)
                ->with(['formFields', 'requirements'])
                ->first();

            if ($service) {
                foreach ($service->formFields as $field) {
                    if ($field->is_required) {
                        $rules["form_data.{$field->field_key}"] = ['required', 'string', 'max:2000'];
                    }
                }

                foreach ($service->requirements as $requirement) {
                    if ($requirement->is_online_upload && $requirement->is_required) {
                        $reqMax = $requirement->max_file_size_kb ?: $maxSize;
                        $rules["documents.{$requirement->id}"] = ['required', 'file', "max:{$reqMax}", "mimes:{$allowedTypes}"];
                    }
                }
            }
        }

        return $rules;
    }
}
