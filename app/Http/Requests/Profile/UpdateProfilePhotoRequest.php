<?php

namespace App\Http\Requests\Profile;

use App\Config\AppConfig;
use App\Http\Requests\BaseRequest;

class UpdateProfilePhotoRequest extends BaseRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, array<int, string>> */
    public function rules(): array
    {
        return [
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:'.AppConfig::getMaxUploadSizeKb()],
        ];
    }
}
