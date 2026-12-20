<?php

namespace App\Http\Requests\Staff;

use App\Http\Requests\BaseRequest;

class TransitionApplicationRequest extends BaseRequest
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
        $requiresPublicNote = $this->routeIs(
            'staff.applications.request-correction',
            'staff.applications.reject',
        );

        return [
            'public_note' => $requiresPublicNote ? 'required|string|max:1000' : 'nullable|string|max:1000',
            'internal_note' => 'nullable|string|max:1000',
            'verification_note' => 'nullable|string|max:1000',
            'ready_document' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'handover_proof' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
        ];
    }
}
