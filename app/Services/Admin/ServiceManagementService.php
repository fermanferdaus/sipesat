<?php

namespace App\Services\Admin;

use App\Models\AuditLog;
use App\Models\Service;
use App\Models\ServiceFormField;
use App\Models\ServiceRequirement;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class ServiceManagementService
{
    public function list(?string $status = null, int $perPage = 15): LengthAwarePaginator
    {
        $query = Service::withCount('applications')
            ->orderBy('sort_order')
            ->orderBy('name');

        if ($status) {
            $query->where('publication_status', $status);
        }

        return $query->paginate($perPage);
    }

    public function getActiveServices(): Collection
    {
        return Service::active()
            ->with(['requirements' => fn ($q) => $q->orderBy('sort_order')])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();
    }

    public function getServiceWithDetails(Service $service): Service
    {
        return $service->load(['requirements', 'formFields']);
    }

    public function create(array $data, User $admin): Service
    {
        $service = Service::create($data);

        AuditLog::log('service_created', 'service', $service->id, $admin->id);

        return $service;
    }

    public function update(Service $service, array $data, User $admin): Service
    {
        $service->update($data);

        AuditLog::log('service_updated', 'service', $service->id, $admin->id, [
            'changes' => array_keys($data),
        ]);

        return $service->fresh();
    }

    public function delete(Service $service, User $admin): void
    {
        if ($service->applications()->exists()) {
            $service->update(['publication_status' => 'inactive']);

            return;
        }

        AuditLog::log('service_deleted', 'service', $service->id, $admin->id);
        $service->delete();
    }

    public function createRequirement(Service $service, array $data): ServiceRequirement
    {
        return ServiceRequirement::create(array_merge($data, [
            'service_id' => $service->id,
        ]));
    }

    public function updateRequirement(ServiceRequirement $requirement, array $data): ServiceRequirement
    {
        $requirement->update($data);

        return $requirement->fresh();
    }

    public function deleteRequirement(ServiceRequirement $requirement): void
    {
        $requirement->delete();
    }

    public function createFormField(Service $service, array $data): ServiceFormField
    {
        return ServiceFormField::create(array_merge($data, [
            'service_id' => $service->id,
        ]));
    }

    public function updateFormField(ServiceFormField $formField, array $data): ServiceFormField
    {
        $formField->update($data);

        return $formField->fresh();
    }

    public function deleteFormField(ServiceFormField $formField): void
    {
        $formField->delete();
    }
}
