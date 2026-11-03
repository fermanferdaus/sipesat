<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Services\Admin\ServiceManagementService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function __construct(
        private readonly ServiceManagementService $serviceManagementService,
    ) {}

    public function index(Request $request): Response
    {
        $services = $this->serviceManagementService->list($request->query('status'));

        return Inertia::render('admin/services/index', [
            'services' => $services,
            'filters' => ['status' => $request->query('status')],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/services/create');
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'code' => 'required|string|max:50|unique:services,code',
            'name' => 'required|string|max:255',
            'unit' => 'nullable|string|max:100',
            'description' => 'required|string',
            'publication_status' => 'required|in:draft,active,inactive',
            'pickup_instructions' => 'nullable|string',
            'estimated_duration' => 'nullable|string|max:255',
            'estimated_cost' => 'nullable|string|max:255',
            'source_reference' => 'nullable|string|max:255',
        ]);

        $this->serviceManagementService->create($data, $request->user());

        return redirect()->route('admin.services.index')->with('flash', [
            'type' => 'success',
            'message' => 'Layanan berhasil dibuat.',
        ]);
    }

    public function show(Service $service): Response
    {
        return Inertia::render('admin/services/show', [
            'service' => $this->serviceManagementService->getServiceWithDetails($service),
        ]);
    }

    public function edit(Service $service): Response
    {
        return Inertia::render('admin/services/edit', [
            'service' => $service->load(['requirements', 'formFields']),
        ]);
    }

    public function update(Request $request, Service $service): RedirectResponse
    {
        $data = $request->validate([
            'code' => "required|string|max:50|unique:services,code,{$service->id}",
            'name' => 'required|string|max:255',
            'unit' => 'nullable|string|max:100',
            'description' => 'required|string',
            'publication_status' => 'required|in:draft,active,inactive',
            'pickup_instructions' => 'nullable|string',
            'estimated_duration' => 'nullable|string|max:255',
            'estimated_cost' => 'nullable|string|max:255',
            'source_reference' => 'nullable|string|max:255',
        ]);

        $this->serviceManagementService->update($service, $data, $request->user());

        return redirect()->route('admin.services.index')->with('flash', [
            'type' => 'success',
            'message' => 'Layanan berhasil diperbarui.',
        ]);
    }

    public function destroy(Service $service, Request $request): RedirectResponse
    {
        $this->serviceManagementService->delete($service, $request->user());

        return redirect()->route('admin.services.index')->with('flash', [
            'type' => 'success',
            'message' => 'Layanan berhasil dihapus.',
        ]);
    }
}
