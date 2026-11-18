<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\BaseRequest;
use Illuminate\Support\Str;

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
        return [
            'field_key' => ['required', 'string', 'max:100', 'regex:/^[a-z0-9_]+$/'],
            'label' => ['required', 'string', 'max:255'],
            'field_type' => ['required', 'string', 'in:text,textarea,select,number,date,checkbox'],
            'options' => ['nullable', 'array'],
            'options.*' => ['string', 'max:255'],
            'placeholder' => ['nullable', 'string', 'max:255'],
            'help_text' => ['nullable', 'string', 'max:500'],
            'is_required' => ['boolean'],
            'sort_order' => ['integer', 'min:0'],
        ];
    }
}
