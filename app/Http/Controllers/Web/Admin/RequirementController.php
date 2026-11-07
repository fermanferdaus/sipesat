<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveRequirementRequest;
use App\Models\Service;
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
        $service->load('requirements');

        return Inertia::render('admin/requirements/index', [
            'service' => $service,
            'requirements' => $service->requirements,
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
}
