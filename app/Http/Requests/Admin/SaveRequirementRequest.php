<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\BaseRequest;

class SaveRequirementRequest extends BaseRequest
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
        return [
            'label' => 'required|string|max:255',
            'description' => 'nullable|string',
            'requirement_type' => 'required|in:document,text,physical',
            'is_required' => 'boolean',
            'is_online_upload' => 'boolean',
            'is_physical_document' => 'boolean',
            'allowed_file_types' => 'nullable|string|max:255',
            'max_file_size_kb' => 'nullable|integer|min:1',
            'sort_order' => 'integer',
        ];
    }
}
