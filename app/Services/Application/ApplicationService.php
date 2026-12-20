<?php

namespace App\Services\Application;

use App\Config\AppConfig;
use App\Exceptions\BadRequestException;
use App\Exceptions\ForbiddenException;
use App\Models\Application;
use App\Models\ApplicationStatusHistory;
use App\Models\AuditLog;
use App\Models\Notification;
use App\Models\Payment;
use App\Models\PickupRecord;
use App\Models\Role;
use App\Models\Service;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ApplicationService
{
    public function listForUser(User $user, ?string $status = null, ?string $search = null, int $perPage = 15): LengthAwarePaginator
    {
        $query = Application::where('user_id', $user->id)
            ->with(['service:id,name,code'])
            ->orderByDesc('created_at');

        if ($status) {
            $query->where('status', $status);
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('registration_number', 'like', "%{$search}%")
                    ->orWhereHas('service', fn ($sq) => $sq->where('name', 'like', "%{$search}%"));
            });
        }

        return $query->paginate($perPage);
    }

    public function listForStaff(?string $status = null, ?int $serviceId = null, ?string $search = null, int $perPage = 15): LengthAwarePaginator
    {
        $query = Application::with([
            'user:id,name,email',
            'service:id,name,code',
            'pickupRecord.handedOverBy:id,name',
        ])
            ->where('status', '!=', Application::STATUS_DRAFT)
            ->orderByDesc('submitted_at');

        if ($status) {
            $query->where('status', $status);
        }

        if ($serviceId) {
            $query->where('service_id', $serviceId);
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('registration_number', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($uq) => $uq->where('name', 'like', "%{$search}%"));
            });
        }

        return $query->paginate($perPage);
    }

    public function listPickups(?string $tab = null, ?string $search = null, int $perPage = 15): LengthAwarePaginator
    {
        $query = Application::with([
            'user:id,name,email',
            'service:id,name,code',
            'pickupRecord.handedOverBy:id,name',
        ])->orderByDesc('updated_at');

        if ($tab === 'picked_up') {
            $query->where('status', Application::STATUS_PICKED_UP);
        } elseif ($tab === 'all') {
            $query->whereIn('status', [Application::STATUS_READY, Application::STATUS_PICKED_UP]);
        } else {
            $query->where('status', Application::STATUS_READY);
        }

        if ($search) {
            $query->where(function ($q) use ($search): void {
                $q->where('registration_number', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($uq) => $uq->where('name', 'like', "%{$search}%"));
            });
        }

        return $query->paginate($perPage)->withQueryString();
    }

    public function create(User $user, Service $service, array $formData): Application
    {
        if (! $service->isActive()) {
            throw new BadRequestException('Layanan ini tidak tersedia untuk pengajuan.');
        }

        if (! $user->hasCompleteProfile()) {
            throw new BadRequestException('Lengkapi profil Anda terlebih dahulu.');
        }

        return DB::transaction(function () use ($user, $service, $formData): Application {
            $application = Application::create([
                'registration_number' => $this->generateRegistrationNumber(),
                'user_id' => $user->id,
                'service_id' => $service->id,
                'status' => Application::STATUS_DRAFT,
                'form_data' => $formData,
            ]);

            ApplicationStatusHistory::create([
                'application_id' => $application->id,
                'from_status' => null,
                'to_status' => Application::STATUS_DRAFT,
                'actor_user_id' => $user->id,
            ]);

            return $application;
        });
    }

    public function submit(Application $application, User $user): Application
    {
        $this->ensureOwnership($application, $user);
        $application->loadMissing('service');

        $requiresPayment = (int) $application->service->fee_amount > 0
            && ! $application->payments()->where('status', Payment::STATUS_PAID)->exists();

        $targetStatus = $requiresPayment
            ? Application::STATUS_AWAITING_PAYMENT
            : Application::STATUS_PENDING;

        if (! $application->canTransitionTo($targetStatus)) {
            throw new BadRequestException('Pengajuan tidak dapat dikirim dari status saat ini.');
        }

        return DB::transaction(function () use ($application, $user, $targetStatus, $requiresPayment): Application {
            $fromStatus = $application->status;

            $application->update([
                'status' => $targetStatus,
                'submitted_at' => now(),
            ]);

            ApplicationStatusHistory::create([
                'application_id' => $application->id,
                'from_status' => $fromStatus,
                'to_status' => $targetStatus,
                'actor_user_id' => $user->id,
            ]);

            if ($requiresPayment) {
                $formattedFee = number_format((int) $application->service->fee_amount, 0, ',', '.');
                Notification::create([
                    'user_id' => $user->id,
                    'application_id' => $application->id,
                    'type' => 'payment_required',
                    'title' => 'Menunggu Pembayaran',
                    'message' => "Pengajuan {$application->registration_number} menunggu pembayaran sebesar Rp {$formattedFee}.",
                ]);

                AuditLog::log('application_awaiting_payment', 'application', $application->id, $user->id);

                return $application->fresh();
            }

            Notification::create([
                'user_id' => $user->id,
                'application_id' => $application->id,
                'type' => 'application_submitted',
                'title' => 'Pengajuan Terkirim',
                'message' => "Pengajuan {$application->registration_number} berhasil dikirim dan menunggu verifikasi.",
            ]);

            $this->notifyStaff(
                $application,
                'application_submitted',
                'Pengajuan Baru',
                "Pengajuan {$application->registration_number} oleh {$user->name} menunggu verifikasi.",
            );

            AuditLog::log('application_submitted', 'application', $application->id, $user->id);

            return $application->fresh();
        });
    }

    public function resubmit(Application $application, User $user, ?array $formData = null): Application
    {
        $this->ensureOwnership($application, $user);

        if (! $application->canTransitionTo(Application::STATUS_PENDING)) {
            throw new BadRequestException('Pengajuan tidak dapat dikirim ulang dari status saat ini.');
        }

        return DB::transaction(function () use ($application, $user, $formData): Application {
            $fromStatus = $application->status;

            $updateData = ['status' => Application::STATUS_PENDING];
            if ($formData !== null) {
                $updateData['form_data'] = $formData;
            }

            $application->update($updateData);

            ApplicationStatusHistory::create([
                'application_id' => $application->id,
                'from_status' => $fromStatus,
                'to_status' => Application::STATUS_PENDING,
                'actor_user_id' => $user->id,
                'public_note' => 'Pengajuan telah diperbaiki dan dikirim ulang.',
            ]);

            Notification::create([
                'user_id' => $user->id,
                'application_id' => $application->id,
                'type' => 'application_resubmitted',
                'title' => 'Pengajuan Dikirim Ulang',
                'message' => "Pengajuan {$application->registration_number} telah diperbaiki dan dikirim ulang.",
            ]);

            $this->notifyStaff(
                $application,
                'application_resubmitted',
                'Pengajuan Dikirim Ulang',
                "Pengajuan {$application->registration_number} oleh {$user->name} telah diperbaiki dan menunggu verifikasi.",
            );

            return $application->fresh();
        });
    }

    public function transitionStatus(
        Application $application,
        string $newStatus,
        User $actor,
        ?string $publicNote = null,
        ?string $internalNote = null,
    ): Application {
        return DB::transaction(function () use ($application, $newStatus, $actor, $publicNote, $internalNote): Application {
            /** @var Application $locked */
            $locked = Application::whereKey($application->id)->lockForUpdate()->firstOrFail();

            if (! $locked->canTransitionTo($newStatus)) {
                throw new BadRequestException(
                    "Transisi dari '{$locked->getStatusLabel()}' ke '".(Application::STATUS_LABELS[$newStatus] ?? $newStatus)."' tidak diizinkan."
                );
            }

            $fromStatus = $locked->status;

            $locked->update(['status' => $newStatus]);

            ApplicationStatusHistory::create([
                'application_id' => $locked->id,
                'from_status' => $fromStatus,
                'to_status' => $newStatus,
                'actor_user_id' => $actor->id,
                'public_note' => $publicNote,
                'internal_note' => $internalNote,
            ]);

            $this->notifyStatusChange($locked, $fromStatus, $newStatus, $publicNote);

            AuditLog::log(
                'application_status_changed',
                'application',
                $locked->id,
                $actor->id,
                ['from' => $fromStatus, 'to' => $newStatus],
            );

            return $locked->fresh() ?? $locked;
        });
    }

    public function markReadyForPickup(
        Application $application,
        User $actor,
        ?string $publicNote = null,
        ?string $internalNote = null,
        ?UploadedFile $readyDocument = null,
    ): Application {
        return DB::transaction(function () use ($application, $actor, $publicNote, $internalNote, $readyDocument): Application {
            $updated = $this->transitionStatus(
                $application,
                Application::STATUS_READY,
                $actor,
                $publicNote,
                $internalNote,
            );

            if ($readyDocument instanceof UploadedFile) {
                $path = $readyDocument->store("applications/{$application->id}/ready", 'private');
                if (is_string($path)) {
                    $updated->update(['ready_document_path' => $path]);
                }
            }

            return $updated->fresh() ?? $updated;
        });
    }

    public function recordPickup(
        Application $application,
        User $actor,
        ?string $internalNote = null,
        ?string $verificationNote = null,
        ?UploadedFile $handoverProof = null,
    ): Application {
        return DB::transaction(function () use ($application, $actor, $internalNote, $verificationNote, $handoverProof): Application {
            $updated = $this->transitionStatus(
                $application,
                Application::STATUS_PICKED_UP,
                $actor,
                $verificationNote,
                $internalNote,
            );

            $proofPath = null;
            if ($handoverProof instanceof UploadedFile) {
                $stored = $handoverProof->store("applications/{$application->id}/handover", 'private');
                $proofPath = is_string($stored) ? $stored : null;
            }

            PickupRecord::firstOrCreate(
                ['application_id' => $application->id],
                [
                    'handed_over_by' => $actor->id,
                    'picked_up_at' => now(),
                    'verification_note' => $verificationNote,
                    'handover_proof_path' => $proofPath,
                ],
            );

            return $updated;
        });
    }

    public function cancel(Application $application, User $user, ?string $reason = null): void
    {
        $this->ensureOwnership($application, $user);

        if (! in_array($application->status, [
            Application::STATUS_DRAFT,
            Application::STATUS_AWAITING_PAYMENT,
            Application::STATUS_PENDING,
            Application::STATUS_NEEDS_CORRECTION,
        ], true)) {
            throw new BadRequestException('Pengajuan yang sudah diverifikasi atau diproses tidak dapat dibatalkan.');
        }

        DB::transaction(function () use ($application, $user, $reason): void {
            foreach ($application->documents as $doc) {
                Storage::disk('private')->delete($doc->storage_path);
                $doc->delete();
            }

            AuditLog::log('application_cancelled', 'application', $application->id, $user->id, [
                'registration_number' => $application->registration_number,
                'reason' => $reason,
            ]);

            Notification::where('application_id', $application->id)->delete();
            $application->statusHistories()->delete();
            $application->delete();
        });
    }

    private function notifyStatusChange(Application $application, string $from, string $to, ?string $note): void
    {
        $label = Application::STATUS_LABELS[$to] ?? $to;
        $messages = [
            Application::STATUS_NEEDS_CORRECTION => "Pengajuan {$application->registration_number} perlu diperbaiki.".($note ? " Catatan: {$note}" : ''),
            Application::STATUS_VERIFIED => "Pengajuan {$application->registration_number} telah terverifikasi.",
            Application::STATUS_PROCESSING => "Pengajuan {$application->registration_number} sedang diproses.",
            Application::STATUS_READY => "Surat untuk pengajuan {$application->registration_number} siap diambil di Polres.",
            Application::STATUS_PICKED_UP => "Surat untuk pengajuan {$application->registration_number} telah diserahkan.",
            Application::STATUS_REJECTED => "Pengajuan {$application->registration_number} ditolak.".($note ? " Alasan: {$note}" : ''),
        ];

        if (isset($messages[$to])) {
            Notification::create([
                'user_id' => $application->user_id,
                'application_id' => $application->id,
                'type' => "status_{$to}",
                'title' => $label,
                'message' => $messages[$to],
            ]);
        }
    }

    private function notifyStaff(Application $application, string $type, string $title, string $message): void
    {
        $staffIds = User::whereHas('role', fn ($query) => $query
            ->whereIn('code', [Role::PETUGAS, Role::ADMIN]))
            ->pluck('id');

        foreach ($staffIds as $staffId) {
            Notification::create([
                'user_id' => $staffId,
                'application_id' => $application->id,
                'type' => $type,
                'title' => $title,
                'message' => $message,
            ]);
        }
    }

    private function ensureOwnership(Application $application, User $user): void
    {
        if ($application->user_id !== $user->id) {
            throw new ForbiddenException('Anda tidak memiliki akses ke pengajuan ini.');
        }
    }

    private function generateRegistrationNumber(): string
    {
        $prefix = AppConfig::getRegistrationNumberPrefix();
        $date = now()->format('Ymd');

        do {
            $random = strtoupper(Str::random(4));
            $number = "{$prefix}-{$date}-{$random}";
        } while (Application::where('registration_number', $number)->exists());

        return $number;
    }
}
