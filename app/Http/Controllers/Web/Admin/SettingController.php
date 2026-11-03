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
        'site_name', 'site_description', 'contact', 'faqs',
        'privacy_policy', 'footer_note',
    ];

    public function index(): Response
    {
        $settings = [];
        foreach (self::SETTING_KEYS as $key) {
            $settings[$key] = SiteSetting::getValue($key, '');
        }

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

        AuditLog::log('settings_updated', 'site_setting', null, $request->user()->id);

        return back()->with('flash', ['type' => 'success', 'message' => 'Pengaturan berhasil disimpan.']);
    }
}
