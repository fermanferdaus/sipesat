<?php

namespace App\Http\Requests\Application;

use App\Http\Requests\BaseRequest;
use App\Services\Payment\MidtransService;
use Illuminate\Validation\Rule;

class CreatePaymentRequest extends BaseRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'channel_code' => ['required', 'string', Rule::in(MidtransService::supportedChannelCodes())],
        ];
    }
}
