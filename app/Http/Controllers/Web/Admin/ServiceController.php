<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveServiceRequest;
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

    public function store(SaveServiceRequest $request): RedirectResponse
    {
        $this->serviceManagementService->create($request->validated(), $request->user());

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
            'service' => $this->serviceManagementService->getServiceWithDetails($service),
        ]);
    }

    public function update(SaveServiceRequest $request, Service $service): RedirectResponse
    {
        $this->serviceManagementService->update($service, $request->validated(), $request->user());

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
