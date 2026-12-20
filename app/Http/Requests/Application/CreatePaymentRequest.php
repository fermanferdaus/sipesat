<?php

namespace App\Http\Requests\Application;

use App\Http\Requests\BaseRequest;
use App\Services\Payment\XenditService;
use Illuminate\Validation\Rule;

class CreatePaymentRequest extends BaseRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'channel_code' => ['required', 'string', Rule::in(XenditService::supportedChannelCodes())],
            'mobile_number' => ['nullable', 'string', 'max:20', 'regex:/^[0-9+\-\s]+$/'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'channel_code' => 'metode pembayaran',
            'mobile_number' => 'nomor ponsel e-wallet',
        ];
    }
}
