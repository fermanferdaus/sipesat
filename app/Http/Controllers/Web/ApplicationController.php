<?php

namespace App\Http\Controllers\Web;

use App\Exceptions\BadRequestException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Application\CreateApplicationRequest;
use App\Http\Requests\Application\ResubmitApplicationRequest;
use App\Http\Requests\Application\UploadDocumentRequest;
use App\Models\Application;
use App\Models\Payment;
use App\Models\Service;
use App\Services\Application\ApplicationService;
use App\Services\Application\DocumentService;
use App\Services\Payment\MidtransService;
use App\Services\Profile\ProfileService;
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
        private readonly DocumentService $documentService,
        private readonly ProfileService $profileService,
        private readonly MidtransService $midtransService,
    ) {}

    public function index(Request $request): Response
    {
        $applications = $this->applicationService->listForUser(
            $request->user(),
            $request->query('status'),
            $request->query('search'),
        );

        return Inertia::render('applications/index', [
            'applications' => $applications,
            'filters' => [
                'status' => $request->query('status'),
                'search' => $request->query('search'),
            ],
        ]);
    }

    public function selectService(): Response
    {
        $services = Service::active()
            ->with(['requirements' => fn ($q) => $q->orderBy('sort_order')])
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('applications/select-service', [
            'services' => $services,
        ]);
    }

    public function create(Request $request, Service $service): Response
    {
        if (! $service->isActive()) {
            abort(404);
        }

        $service->load(['requirements', 'formFields']);

        return Inertia::render('applications/create', [
            'service' => $service,
            'profile' => $this->profileService->getDecryptedProfile($request->user()),
        ]);
    }

    public function store(CreateApplicationRequest $request): RedirectResponse
    {
        $service = Service::where('code', $request->validated('service_code'))->firstOrFail();

        $application = $this->applicationService->create(
            $request->user(),
            $service,
            $request->validated('form_data', []),
        );

        try {
            if ($request->hasFile('documents')) {
                foreach ($request->file('documents') as $key => $file) {
                    $this->documentService->upload($application, $file, (int) $key ?: null, $request->user());
                }
            }

            $submitted = $this->applicationService->submit($application, $request->user());
        } catch (\Throwable $exception) {
            $this->applicationService->cancel($application->fresh(), $request->user(), 'rollback_on_create_error');

            throw $exception;
        }

        if ($submitted->status === Application::STATUS_AWAITING_PAYMENT) {
            return redirect()->route('applications.payment', $submitted)->with('flash', [
                'type' => 'success',
                'message' => "Pengajuan berhasil dibuat ({$submitted->registration_number}). Silakan pilih metode pembayaran.",
            ]);
        }

        return redirect()->route('applications.show', $application)->with('flash', [
            'type' => 'success',
            'message' => "Pengajuan berhasil dikirim. Nomor registrasi: {$application->registration_number}",
        ]);
    }

    public function show(Request $request, Application $application): Response
    {
        if ($application->user_id !== $request->user()->id) {
            abort(403);
        }

        $application->load([
            'service' => fn ($q) => $q->with(['formFields', 'requirements']),
            'documents.requirement:id,label',
            'statusHistories' => fn ($q) => $q->with('actor:id,name'),
            'pickupRecord.handedOverBy:id,name',
            'latestPayment',
        ]);

        if (
            $application->status === Application::STATUS_AWAITING_PAYMENT &&
            $application->latestPayment instanceof Payment &&
            $application->latestPayment->status === Payment::STATUS_PENDING &&
            $application->latestPayment->payment_request_id
        ) {
            try {
                $this->midtransService->syncPaymentStatus($application->latestPayment);
                $application->refresh()->load([
                    'service' => fn ($q) => $q->with(['formFields', 'requirements']),
                    'documents.requirement:id,label',
                    'statusHistories' => fn ($q) => $q->with('actor:id,name'),
                    'pickupRecord.handedOverBy:id,name',
                    'latestPayment',
                ]);
            } catch (BadRequestException) {
            }
        }

        return Inertia::render('applications/show', [
            'application' => $application,
            'profile' => $this->profileService->getDecryptedProfile($request->user()),
        ]);
    }

    public function uploadDocument(UploadDocumentRequest $request, Application $application): RedirectResponse
    {
        $this->documentService->upload(
            $application,
            $request->file('document'),
            $request->validated('requirement_id'),
            $request->user(),
        );

        return back()->with('flash', [
            'type' => 'success',
            'message' => 'Dokumen berhasil diunggah.',
        ]);
    }

    public function resubmit(ResubmitApplicationRequest $request, Application $application): RedirectResponse
    {
        if ($request->hasFile('documents')) {
            foreach ($request->file('documents') as $key => $file) {
                $this->documentService->upload($application, $file, (int) $key ?: null, $request->user());
            }
        }

        $this->applicationService->resubmit(
            $application,
            $request->user(),
            $request->validated('form_data'),
        );

        return redirect()->route('applications.show', $application)->with('flash', [
            'type' => 'success',
            'message' => 'Pengajuan berhasil dikirim ulang.',
        ]);
    }

    public function cancel(Request $request, Application $application): RedirectResponse
    {
        $regNo = $application->registration_number;
        $this->applicationService->cancel($application, $request->user(), $request->input('reason'));

        return redirect()->route('applications.index')->with('flash', [
            'type' => 'success',
            'message' => "Pengajuan {$regNo} telah dibatalkan.",
        ]);
    }

    public function serveReadyDocument(Request $request, Application $application): StreamedResponse
    {
        if ($application->user_id !== $request->user()->id) {
            abort(403);
        }

        $path = $application->ready_document_path;
        if (! $path || ! Storage::disk('private')->exists($path)) {
            abort(404);
        }

        return Storage::disk('private')->response($path);
    }
}
