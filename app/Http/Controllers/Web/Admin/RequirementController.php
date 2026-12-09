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

    public function create(Service $service): Response
    {
        return Inertia::render('admin/requirements/create', [
            'service' => $service,
            'nextSortOrder' => ((int) $service->requirements()->max('sort_order')) + 1,
        ]);
    }

    public function store(SaveRequirementRequest $request, Service $service): RedirectResponse
    {
        $this->serviceManagementService->createRequirement($service, $request->validated());

        return redirect()
            ->route('admin.requirements.index', $service)
            ->with('flash', ['type' => 'success', 'message' => 'Persyaratan berhasil ditambahkan.']);
    }

    public function edit(ServiceRequirement $requirement): Response
    {
        $requirement->load('service');

        return Inertia::render('admin/requirements/edit', [
            'service' => $requirement->service,
            'requirement' => $requirement,
        ]);
    }

    public function update(SaveRequirementRequest $request, ServiceRequirement $requirement): RedirectResponse
    {
        $this->serviceManagementService->updateRequirement($requirement, $request->validated());

        return redirect()
            ->route('admin.requirements.index', $requirement->service_id)
            ->with('flash', ['type' => 'success', 'message' => 'Persyaratan berhasil diperbarui.']);
    }

    public function destroy(ServiceRequirement $requirement): RedirectResponse
    {
        $this->serviceManagementService->deleteRequirement($requirement);

        return back()->with('flash', ['type' => 'success', 'message' => 'Persyaratan berhasil dihapus.']);
    }

    public function createFormField(Service $service): Response
    {
        return Inertia::render('admin/form-fields/create', [
            'service' => $service,
            'nextSortOrder' => ((int) $service->formFields()->max('sort_order')) + 1,
        ]);
    }

    public function storeFormField(SaveFormFieldRequest $request, Service $service): RedirectResponse
    {
        $this->serviceManagementService->createFormField($service, $request->validated());

        return redirect()
            ->route('admin.requirements.index', $service)
            ->with('flash', ['type' => 'success', 'message' => 'Kolom formulir dinamis berhasil ditambahkan.']);
    }

    public function editFormField(ServiceFormField $formField): Response
    {
        $formField->load('service');

        return Inertia::render('admin/form-fields/edit', [
            'service' => $formField->service,
            'formField' => $formField,
        ]);
    }

    public function updateFormField(SaveFormFieldRequest $request, ServiceFormField $formField): RedirectResponse
    {
        $this->serviceManagementService->updateFormField($formField, $request->validated());

        return redirect()
            ->route('admin.requirements.index', $formField->service_id)
            ->with('flash', ['type' => 'success', 'message' => 'Kolom formulir dinamis berhasil diperbarui.']);
    }

    public function destroyFormField(ServiceFormField $formField): RedirectResponse
    {
        $this->serviceManagementService->deleteFormField($formField);

        return back()->with('flash', ['type' => 'success', 'message' => 'Kolom formulir dinamis berhasil dihapus.']);
    }
}
