<?php

namespace App\Http\Controllers\Web\Staff;

use App\Http\Controllers\Controller;
use App\Http\Requests\Staff\TransitionApplicationRequest;
use App\Models\Application;
use App\Models\PickupRecord;
use App\Models\Service;
use App\Services\Application\ApplicationService;
use App\Services\Profile\ProfileService;
use App\Support\PortalContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ApplicationController extends Controller
{
    public function __construct(
        private readonly ApplicationService $applicationService,
        private readonly ProfileService $profileService,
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
            'services' => Service::active()->select('id', 'code', 'name')->get(),
            'filters' => [
                'status' => $request->query('status'),
                'service_id' => $request->query('service_id'),
                'search' => $request->query('search'),
            ],
        ]);
    }

    public function pickups(Request $request): Response
    {
        $tabInput = $request->query('tab');
        $tab = is_string($tabInput) && in_array($tabInput, ['ready', 'picked_up', 'all'], true)
            ? $tabInput
            : 'ready';
        $search = $request->query('search');
        $searchFilter = is_string($search) ? $search : null;

        return Inertia::render('staff/pickups/index', [
            'applications' => $this->applicationService->listPickups($tab, $searchFilter),
            'counts' => [
                'ready' => Application::where('status', Application::STATUS_READY)->count(),
                'picked_up' => Application::where('status', Application::STATUS_PICKED_UP)->count(),
            ],
            'filters' => [
                'tab' => $tab,
                'search' => $searchFilter,
            ],
        ]);
    }

    public function scan(Request $request, ?string $registrationNumber = null): RedirectResponse
    {
        $code = trim((string) ($registrationNumber ?? $request->query('code', '')));

        if ($code === '') {
            return redirect()->route('staff.applications.index')->with('flash', [
                'type' => 'error',
                'message' => 'Nomor registrasi berkas tidak boleh kosong.',
            ]);
        }

        $application = Application::where('registration_number', $code)->first();

        if (! $application) {
            return redirect()->route('staff.applications.index')->with('flash', [
                'type' => 'error',
                'message' => "Berkas dengan nomor registrasi '{$code}' tidak ditemukan.",
            ]);
        }

        $user = $request->user();

        if ($user && ($user->isAdmin() || $user->isPetugas())) {
            $flash = [
                'type' => 'success',
                'message' => "Berkas {$application->registration_number} berhasil dipindai.",
            ];

            if (! PortalContext::isInternal($request)) {
                return redirect()->away(PortalContext::internalUrl($request, "/petugas/pengajuan/{$application->id}"))->with('flash', $flash);
            }

            return redirect()->route('staff.applications.show', $application)->with('flash', $flash);
        }

        return redirect()->route('applications.show', $application);
    }

    public function show(Application $application): Response
    {
        $application->load([
            'user:id,name,email',
            'user.profile',
            'service.formFields',
            'service.requirements',
            'documents.requirement:id,label',
            'statusHistories' => fn ($q) => $q->with('actor:id,name'),
            'pickupRecord.handedOverBy:id,name',
            'latestPayment',
        ]);

        $allowed = Application::ALLOWED_TRANSITIONS[$application->status] ?? [];

        return Inertia::render('staff/applications/show', [
            'application' => $application,
            'applicantProfile' => $this->profileService->getDecryptedProfile($application->user),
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

    public function verify(TransitionApplicationRequest $request, Application $application): RedirectResponse
    {
        $this->applicationService->transitionStatus(
            $application,
            Application::STATUS_VERIFIED,
            $request->user(),
            $request->validated('public_note'),
            $request->validated('internal_note'),
        );

        return back()->with('flash', ['type' => 'success', 'message' => 'Pengajuan berhasil diverifikasi.']);
    }

    public function requestCorrection(TransitionApplicationRequest $request, Application $application): RedirectResponse
    {
        $this->applicationService->transitionStatus(
            $application,
            Application::STATUS_NEEDS_CORRECTION,
            $request->user(),
            $request->validated('public_note'),
            $request->validated('internal_note'),
        );

        return back()->with('flash', ['type' => 'success', 'message' => 'Permintaan perbaikan berhasil dikirim.']);
    }

    public function reject(TransitionApplicationRequest $request, Application $application): RedirectResponse
    {
        $this->applicationService->transitionStatus(
            $application,
            Application::STATUS_REJECTED,
            $request->user(),
            $request->validated('public_note'),
            $request->validated('internal_note'),
        );

        return back()->with('flash', ['type' => 'success', 'message' => 'Pengajuan berhasil ditolak.']);
    }

    public function startProcessing(TransitionApplicationRequest $request, Application $application): RedirectResponse
    {
        $this->applicationService->transitionStatus(
            $application,
            Application::STATUS_PROCESSING,
            $request->user(),
            $request->validated('public_note'),
            $request->validated('internal_note'),
        );

        return back()->with('flash', ['type' => 'success', 'message' => 'Proses pengajuan dimulai.']);
    }

    public function readyForPickup(TransitionApplicationRequest $request, Application $application): RedirectResponse
    {
        $this->applicationService->markReadyForPickup(
            $application,
            $request->user(),
            $request->validated('public_note'),
            $request->validated('internal_note'),
            $request->file('ready_document'),
        );

        return back()->with('flash', ['type' => 'success', 'message' => 'Pengajuan ditandai siap diambil.']);
    }

    public function recordPickup(TransitionApplicationRequest $request, Application $application): RedirectResponse
    {
        $this->applicationService->recordPickup(
            $application,
            $request->user(),
            $request->validated('internal_note'),
            $request->validated('verification_note') ?? $request->validated('public_note'),
            $request->file('handover_proof'),
        );

        return back()->with('flash', ['type' => 'success', 'message' => 'Penyerahan surat berhasil dicatat.']);
    }

    public function serveReadyDocument(Application $application): StreamedResponse
    {
        $path = $application->ready_document_path;
        if (! $path || ! Storage::disk('private')->exists($path)) {
            abort(404);
        }

        return Storage::disk('private')->response($path);
    }

    public function serveHandoverProof(Application $application): StreamedResponse
    {
        $pickupRecord = $application->pickupRecord;
        if (! $pickupRecord instanceof PickupRecord || ! $pickupRecord->handover_proof_path) {
            abort(404);
        }

        $path = $pickupRecord->handover_proof_path;
        if (! Storage::disk('private')->exists($path)) {
            abort(404);
        }

        return Storage::disk('private')->response($path);
    }
}
