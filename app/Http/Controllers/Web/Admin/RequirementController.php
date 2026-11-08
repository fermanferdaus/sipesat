<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveFormFieldRequest;
use App\Http\Requests\Admin\SaveRequirementRequest;
use App\Models\Service;
use App\Models\ServiceFormField;
use App\Models\ServiceRequirement;
use App\Services\Admin\ServiceManagementService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class RequirementController extends Controller
{
    public function __construct(
        private readonly ServiceManagementService $serviceManagementService,
    ) {}

    public function index(Service $service): Response
    {
        $service->load([
            'requirements' => fn ($q) => $q->orderBy('sort_order'),
            'formFields' => fn ($q) => $q->orderBy('sort_order'),
        ]);

        return Inertia::render('admin/requirements/index', [
            'service' => $service,
            'requirements' => $service->requirements,
            'formFields' => $service->formFields,
        ]);
    }

    public function store(SaveRequirementRequest $request, Service $service): RedirectResponse
    {
        $this->serviceManagementService->createRequirement($service, $request->validated());

        return back()->with('flash', ['type' => 'success', 'message' => 'Persyaratan berhasil ditambahkan.']);
    }

    public function update(SaveRequirementRequest $request, ServiceRequirement $requirement): RedirectResponse
    {
        $this->serviceManagementService->updateRequirement($requirement, $request->validated());

        return back()->with('flash', ['type' => 'success', 'message' => 'Persyaratan berhasil diperbarui.']);
    }

    public function destroy(ServiceRequirement $requirement): RedirectResponse
    {
        $this->serviceManagementService->deleteRequirement($requirement);

        return back()->with('flash', ['type' => 'success', 'message' => 'Persyaratan berhasil dihapus.']);
    }

    public function storeFormField(SaveFormFieldRequest $request, Service $service): RedirectResponse
    {
        $this->serviceManagementService->createFormField($service, $request->validated());

        return back()->with('flash', ['type' => 'success', 'message' => 'Kolom formulir dinamis berhasil ditambahkan.']);
    }

    public function updateFormField(SaveFormFieldRequest $request, ServiceFormField $formField): RedirectResponse
    {
        $this->serviceManagementService->updateFormField($formField, $request->validated());

        return back()->with('flash', ['type' => 'success', 'message' => 'Kolom formulir dinamis berhasil diperbarui.']);
    }

    public function destroyFormField(ServiceFormField $formField): RedirectResponse
    {
        $this->serviceManagementService->deleteFormField($formField);

        return back()->with('flash', ['type' => 'success', 'message' => 'Kolom formulir dinamis berhasil dihapus.']);
    }
}
