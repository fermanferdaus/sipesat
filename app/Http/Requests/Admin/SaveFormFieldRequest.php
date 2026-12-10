<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\BaseRequest;
use App\Models\Service;
use App\Models\ServiceFormField;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class SaveFormFieldRequest extends BaseRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $sourceKey = $this->filled('field_key')
            ? (string) $this->input('field_key')
            : (string) $this->input('label');

        if ($sourceKey !== '') {
            $normalized = (string) preg_replace('/[^a-z0-9_]+/', '_', Str::snake($sourceKey));
            $this->merge([
                'field_key' => trim($normalized, '_'),
            ]);
        }

        if (is_string($this->input('options'))) {
            $raw = trim((string) $this->input('options'));
            $options = $raw !== ''
                ? array_values(array_filter(array_map('trim', preg_split('/[\r\n,]+/', $raw) ?: [])))
                : null;
            $this->merge(['options' => $options]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $service = $this->route('service');
        $formField = $this->route('formField');

        $serviceId = $service instanceof Service
            ? $service->id
            : ($formField instanceof ServiceFormField ? $formField->service_id : null);
        $formFieldId = $formField instanceof ServiceFormField ? $formField->id : null;

        $uniqueFieldKey = Rule::unique('service_form_fields', 'field_key')
            ->where(fn ($query) => $serviceId !== null ? $query->where('service_id', $serviceId) : $query);

        if ($formFieldId !== null) {
            $uniqueFieldKey->ignore($formFieldId);
        }

        return [
            'field_key' => ['required', 'string', 'max:100', 'regex:/^[a-z0-9_]+$/', $uniqueFieldKey],
            'label' => ['required', 'string', 'max:255'],
            'field_type' => ['required', 'string', 'in:text,textarea,select,number,date,checkbox'],
            'options' => ['nullable', 'required_if:field_type,select', 'array', 'min:1'],
            'options.*' => ['string', 'max:255'],
            'placeholder' => ['nullable', 'string', 'max:255'],
            'help_text' => ['nullable', 'string', 'max:500'],
            'is_required' => ['boolean'],
            'sort_order' => ['integer', 'min:0'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'field_key.regex' => 'Kode kolom hanya boleh berisi huruf kecil, angka, dan garis bawah (_).',
            'options.required_if' => 'Pilihan opsi wajib diisi jika tipe kolom adalah Pilihan (Dropdown).',
        ];
    }
}
