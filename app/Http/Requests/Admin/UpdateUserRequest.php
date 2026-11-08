<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\BaseRequest;
use App\Models\Role;

class UpdateUserRequest extends BaseRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->filled('role')) {
            $roleId = Role::where('code', $this->input('role'))->value('id');
            if ($roleId) {
                $this->merge(['role_id' => $roleId]);
            }
        }
    }

    /**
     * @return array<string, string>
     */
    public function rules(): array
    {
        return [
            'name' => 'nullable|string|max:255',
            'role_id' => 'nullable|exists:roles,id',
            'account_status' => 'nullable|in:active,inactive,suspended',
            'password' => 'nullable|string|min:8',
        ];
    }
}
