<?php

namespace App\Http\Controllers\Web\Staff;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\PickupRecord;
use App\Models\Service;
use App\Services\Application\ApplicationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ApplicationController extends Controller
{
    public function __construct(
        private readonly ApplicationService $applicationService,
    ) {}

    public function index(Request $request): Response
    {
        $applications = $this->applicationService->listForStaff(
            $request->query('status'),
            $request->query('service_id') ? (int) $request->query('service_id') : null,
            $request->query('search'),
        );

        return Inertia::render('staff/applications/index', [
            'applications' => $applications,
            'services' => Service::active()->select('id', 'name')->get(),
            'filters' => [
                'status' => $request->query('status'),
                'service_id' => $request->query('service_id'),
                'search' => $request->query('search'),
            ],
        ]);
    }

    public function show(Application $application): Response
    {
        $application->load([
            'user:id,name,email',
            'user.profile',
            'service',
            'documents.requirement:id,label',
            'statusHistories' => fn ($q) => $q->with('actor:id,name')->orderBy('created_at'),
            'pickupRecord.handedOverBy:id,name',
        ]);

        $allowed = Application::ALLOWED_TRANSITIONS[$application->status] ?? [];

        return Inertia::render('staff/applications/show', [
            'application' => $application,
            'canTransitions' => [
                'verify' => in_array(Application::STATUS_VERIFIED, $allowed, true),
                'requestCorrection' => in_array(Application::STATUS_NEEDS_CORRECTION, $allowed, true),
                'reject' => in_array(Application::STATUS_REJECTED, $allowed, true),
                'startProcessing' => in_array(Application::STATUS_PROCESSING, $allowed, true),
                'readyForPickup' => in_array(Application::STATUS_READY, $allowed, true),
                'recordPickup' => in_array(Application::STATUS_PICKED_UP, $allowed, true),
            ],
        ]);
    }

    public function verify(Request $request, Application $application): RedirectResponse
    {
        $this->applicationService->transitionStatus(
            $application,
            Application::STATUS_VERIFIED,
            $request->user(),
            $request->input('public_note'),
            $request->input('internal_note'),
        );

        return back()->with('flash', ['type' => 'success', 'message' => 'Pengajuan berhasil diverifikasi.']);
    }

    public function requestCorrection(Request $request, Application $application): RedirectResponse
    {
        $request->validate(['public_note' => 'required|string|max:1000']);

        $this->applicationService->transitionStatus(
            $application,
            Application::STATUS_NEEDS_CORRECTION,
            $request->user(),
            $request->input('public_note'),
            $request->input('internal_note'),
        );

        return back()->with('flash', ['type' => 'success', 'message' => 'Permintaan perbaikan berhasil dikirim.']);
    }

    public function reject(Request $request, Application $application): RedirectResponse
    {
        $request->validate(['public_note' => 'required|string|max:1000']);

        $this->applicationService->transitionStatus(
            $application,
            Application::STATUS_REJECTED,
            $request->user(),
            $request->input('public_note'),
            $request->input('internal_note'),
        );

        return back()->with('flash', ['type' => 'success', 'message' => 'Pengajuan berhasil ditolak.']);
    }

    public function startProcessing(Request $request, Application $application): RedirectResponse
    {
        $this->applicationService->transitionStatus(
            $application,
            Application::STATUS_PROCESSING,
            $request->user(),
            $request->input('public_note'),
            $request->input('internal_note'),
        );

        return back()->with('flash', ['type' => 'success', 'message' => 'Proses pengajuan dimulai.']);
    }

    public function readyForPickup(Request $request, Application $application): RedirectResponse
    {
        $this->applicationService->transitionStatus(
            $application,
            Application::STATUS_READY,
            $request->user(),
            $request->input('public_note'),
            $request->input('internal_note'),
        );

        return back()->with('flash', ['type' => 'success', 'message' => 'Pengajuan ditandai siap diambil.']);
    }

    public function recordPickup(Request $request, Application $application): RedirectResponse
    {
        $this->applicationService->transitionStatus(
            $application,
            Application::STATUS_PICKED_UP,
            $request->user(),
            null,
            $request->input('internal_note'),
        );

        PickupRecord::create([
            'application_id' => $application->id,
            'handed_over_by' => $request->user()->id,
            'picked_up_at' => now(),
            'verification_note' => $request->input('verification_note'),
        ]);

        return back()->with('flash', ['type' => 'success', 'message' => 'Penyerahan surat berhasil dicatat.']);
    }
}
