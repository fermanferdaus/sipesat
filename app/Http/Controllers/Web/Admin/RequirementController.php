<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Models\ServiceRequirement;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RequirementController extends Controller
{
    public function index(Service $service): Response
    {
        return Inertia::render('admin/requirements/index', [
            'service' => $service->load('requirements'),
        ]);
    }

    public function store(Request $request, Service $service): RedirectResponse
    {
        $data = $request->validate([
            'label' => 'required|string|max:255',
            'description' => 'nullable|string',
            'requirement_type' => 'required|in:document,text,physical',
            'is_required' => 'boolean',
            'is_online_upload' => 'boolean',
            'is_physical_document' => 'boolean',
            'allowed_file_types' => 'nullable|string|max:255',
            'max_file_size_kb' => 'nullable|integer|min:1',
            'sort_order' => 'integer',
        ]);

        $service->requirements()->create($data);

        return back()->with('flash', ['type' => 'success', 'message' => 'Persyaratan berhasil ditambahkan.']);
    }

    public function update(Request $request, ServiceRequirement $requirement): RedirectResponse
    {
        $data = $request->validate([
            'label' => 'required|string|max:255',
            'description' => 'nullable|string',
            'requirement_type' => 'required|in:document,text,physical',
            'is_required' => 'boolean',
            'is_online_upload' => 'boolean',
            'is_physical_document' => 'boolean',
            'allowed_file_types' => 'nullable|string|max:255',
            'max_file_size_kb' => 'nullable|integer|min:1',
            'sort_order' => 'integer',
        ]);

        $requirement->update($data);

        return back()->with('flash', ['type' => 'success', 'message' => 'Persyaratan berhasil diperbarui.']);
    }

    public function destroy(ServiceRequirement $requirement): RedirectResponse
    {
        $requirement->delete();

        return back()->with('flash', ['type' => 'success', 'message' => 'Persyaratan berhasil dihapus.']);
    }
}
