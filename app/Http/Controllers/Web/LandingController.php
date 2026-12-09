<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Support\PortalContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LandingController extends Controller
{
    public function index(Request $request): Response|RedirectResponse
    {
        if (PortalContext::isInternal($request)) {
            $user = $request->user();
            if (! $user) {
                return redirect()->route('login');
            }

            if ($user->isAdmin()) {
                return redirect()->route('admin.dashboard');
            }

            if ($user->isPetugas()) {
                return redirect()->route('staff.dashboard');
            }

            abort(403);
        }

        $services = Service::active()
            ->with(['requirements' => fn ($q) => $q->orderBy('sort_order')])
            ->select('id', 'code', 'name', 'unit', 'description', 'estimated_duration', 'estimated_cost', 'source_reference')
            ->orderBy('sort_order')
            ->get();

        $faqs = json_decode(SiteSetting::getValue('faqs', '[]'), true);
        $contact = json_decode(SiteSetting::getValue('contact', '{}'), true);

        return Inertia::render('welcome', [
            'services' => $services,
            'faqs' => $faqs,
            'contact' => $contact,
        ]);
    }

    public function services(): Response
    {
        $services = Service::active()
            ->with(['requirements' => fn ($q) => $q->orderBy('sort_order')])
            ->select('id', 'code', 'name', 'unit', 'description', 'estimated_duration', 'estimated_cost', 'source_reference')
            ->orderBy('sort_order')
            ->get();

        $contact = json_decode(SiteSetting::getValue('contact', '{}'), true);

        return Inertia::render('public/services', [
            'services' => $services,
            'contact' => $contact,
        ]);
    }

    public function serviceDetail(Service $service): Response
    {
        if (! $service->isActive()) {
            abort(404);
        }

        $service->load(['requirements', 'formFields']);

        $services = Service::active()
            ->select('id', 'code', 'name', 'unit')
            ->orderBy('sort_order')
            ->get();

        $contact = json_decode(SiteSetting::getValue('contact', '{}'), true);

        return Inertia::render('public/service-detail', [
            'service' => $service,
            'services' => $services,
            'contact' => $contact,
        ]);
    }
}
