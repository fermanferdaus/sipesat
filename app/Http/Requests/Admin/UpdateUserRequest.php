<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\BaseRequest;

class UpdateUserRequest extends BaseRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'name' => ['nullable', 'string', 'max:255'],
            'role' => ['nullable', 'string', 'in:masyarakat,petugas,admin'],
            'role_id' => ['nullable', 'exists:roles,id'],
            'account_status' => ['nullable', 'in:active,inactive,suspended'],
            'password' => ['nullable', 'string', 'min:8'],
        ];
    }
}
