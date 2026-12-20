<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\BaseRequest;
use App\Models\Service;

class SaveServiceRequest extends BaseRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, string>
     */
    public function rules(): array
    {
        $service = $this->route('service');
        $serviceId = $service instanceof Service
            ? (string) $service->id
            : (is_scalar($service) ? (string) $service : null);
        $uniqueCodeRule = $serviceId
            ? "required|string|max:50|unique:services,code,{$serviceId}"
            : 'required|string|max:50|unique:services,code';

        return [
            'code' => $uniqueCodeRule,
            'name' => 'required|string|max:255',
            'unit' => 'nullable|string|max:100',
            'description' => 'required|string',
            'publication_status' => 'required|in:draft,active,inactive',
            'pickup_instructions' => 'nullable|string',
            'estimated_duration' => 'nullable|string|max:255',
            'estimated_cost' => 'nullable|string|max:255',
            'fee_amount' => 'nullable|integer|min:0|max:100000000',
            'source_reference' => 'nullable|string|max:255',
        ];
    }
}
