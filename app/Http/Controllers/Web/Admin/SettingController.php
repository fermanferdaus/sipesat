<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\SiteSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    private const SETTING_KEYS = [
        'site_name',
        'site_description',
        'contact',
        'contact_address',
        'contact_phone',
        'contact_email',
        'contact_hours',
        'max_upload_size_mb',
        'allowed_file_types',
        'faqs',
        'privacy_policy',
        'footer_note',
    ];

    public function index(): Response
    {
        $settings = [];
        foreach (self::SETTING_KEYS as $key) {
            $settings[$key] = SiteSetting::getValue($key, '');
        }

        $contact = json_decode((string) ($settings['contact'] ?? '{}'), true) ?: [];
        $settings['contact_address'] = $settings['contact_address'] ?: ($contact['address'] ?? '');
        $settings['contact_phone'] = $settings['contact_phone'] ?: ($contact['phone'] ?? '');
        $settings['contact_email'] = $settings['contact_email'] ?: ($contact['email'] ?? '');
        $settings['contact_hours'] = $settings['contact_hours'] ?: ($contact['hours'] ?? '');

        return Inertia::render('admin/settings/index', [
            'settings' => $settings,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        foreach (self::SETTING_KEYS as $key) {
            if ($request->has($key)) {
                SiteSetting::setValue($key, $request->input($key));
            }
        }

        if ($request->hasAny(['contact_address', 'contact_phone', 'contact_email', 'contact_hours'])) {
            $existingContact = json_decode((string) SiteSetting::getValue('contact', '{}'), true) ?: [];
            $updatedContact = array_merge($existingContact, [
                'address' => $request->input('contact_address', $existingContact['address'] ?? ''),
                'phone' => $request->input('contact_phone', $existingContact['phone'] ?? ''),
                'email' => $request->input('contact_email', $existingContact['email'] ?? ''),
                'hours' => $request->input('contact_hours', $existingContact['hours'] ?? ''),
            ]);
            SiteSetting::setValue('contact', json_encode($updatedContact) ?: '{}');
        }

        AuditLog::log('settings_updated', 'site_setting', null, $request->user()->id);

        return back()->with('flash', ['type' => 'success', 'message' => 'Pengaturan berhasil disimpan.']);
    }
}
