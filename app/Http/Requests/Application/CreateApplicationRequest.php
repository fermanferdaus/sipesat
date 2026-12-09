<?php

namespace App\Http\Requests\Application;

use App\Config\AppConfig;
use App\Http\Requests\BaseRequest;
use App\Models\Service;
use Illuminate\Validation\Rule;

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

        $serviceCode = $this->input('service_code');
        $service = is_string($serviceCode) && $serviceCode !== ''
            ? Service::where('code', $serviceCode)
                ->with(['formFields', 'requirements'])
                ->first()
            : null;

        $effectiveMaxSize = $service
            ? max($maxSize, (int) ($service->requirements->max('max_file_size_kb') ?? 0))
            : $maxSize;

        $rules = [
            'service_code' => ['required', 'string', Rule::exists('services', 'code')->where('publication_status', 'active')],
            'form_data' => ['nullable', 'array'],
            'form_data.*' => ['nullable', 'string'],
            'documents' => ['nullable', 'array'],
            'documents.*' => ['nullable', 'file', "max:{$effectiveMaxSize}", "mimes:{$allowedTypes}"],
        ];

        if ($service) {
            foreach ($service->formFields as $field) {
                if ($field->field_type === 'checkbox') {
                    if ($field->is_required) {
                        $rules["form_data.{$field->field_key}"] = ['required', 'in:1,true,on'];
                    }

                    continue;
                }

                $fieldRules = [$field->is_required ? 'required' : 'nullable', 'string', 'max:2000'];

                if ($field->field_type === 'select' && is_array($field->options) && $field->options !== []) {
                    $fieldRules[] = Rule::in($field->options);
                }

                $rules["form_data.{$field->field_key}"] = $fieldRules;
            }

            foreach ($service->requirements as $requirement) {
                if (! $requirement->is_online_upload) {
                    continue;
                }

                $reqMax = $requirement->max_file_size_kb ?: $maxSize;
                $reqTypes = $requirement->allowed_file_types
                    ? implode(',', AppConfig::normalizeFileTypes($requirement->allowed_file_types))
                    : $allowedTypes;

                $rules["documents.{$requirement->id}"] = [
                    $requirement->is_required ? 'required' : 'nullable',
                    'file',
                    "max:{$reqMax}",
                    'mimes:'.($reqTypes !== '' ? $reqTypes : $allowedTypes),
                ];
            }
        }

        return $rules;
    }
}
