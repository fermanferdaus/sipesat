<?php

namespace App\Services\Application;

use App\Config\AppConfig;
use App\Exceptions\BadRequestException;
use App\Exceptions\ForbiddenException;
use App\Models\Application;
use App\Models\ApplicationDocument;
use App\Models\User;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DocumentService
{
    public function upload(Application $application, UploadedFile $file, ?int $requirementId, User $user): ApplicationDocument
    {
        if ($application->user_id !== $user->id) {
            throw new ForbiddenException('Anda tidak memiliki akses ke pengajuan ini.');
        }

        $this->validateFile($file);

        if ($requirementId !== null) {
            $existingDocs = ApplicationDocument::where('application_id', $application->id)
                ->where('requirement_id', $requirementId)
                ->get();

            foreach ($existingDocs as $existingDoc) {
                Storage::disk('private')->delete($existingDoc->storage_path);
                $existingDoc->delete();
            }
        }

        $path = "applications/{$application->id}/documents/".Str::random(40).'.enc';

        Storage::disk('private')->put($path, Crypt::encryptString($file->getContent()));

        return ApplicationDocument::create([
            'application_id' => $application->id,
            'requirement_id' => $requirementId,
            'storage_path' => $path,
            'original_filename' => $file->getClientOriginalName(),
            'mime_type' => $file->getMimeType(),
            'file_size' => $file->getSize(),
            'uploaded_at' => now(),
        ]);
    }

    public function getAuthorizedDocument(ApplicationDocument $document, User $user): ApplicationDocument
    {
        $application = $document->application;

        $isOwner = $application->user_id === $user->id;
        $isStaffOrAdmin = $user->isPetugas() || $user->isAdmin();

        if (! $isOwner && ! $isStaffOrAdmin) {
            throw new ForbiddenException('Anda tidak memiliki akses ke dokumen ini.');
        }

        return $document;
    }

    public function getFileContent(ApplicationDocument $document): string
    {
        $content = Storage::disk('private')->get($document->storage_path);

        try {
            return Crypt::decryptString($content);
        } catch (DecryptException) {
            return $content;
        }
    }

    private function validateFile(UploadedFile $file): void
    {
        $maxSizeKb = AppConfig::getMaxUploadSizeKb();
        $allowedTypes = config('sipesat.allowed_mime_types', []);

        if ($file->getSize() > $maxSizeKb * 1024) {
            throw new BadRequestException('Ukuran file maksimal '.AppConfig::getMaxUploadSizeMb().' MB.');
        }

        if (! empty($allowedTypes) && ! in_array($file->getMimeType(), $allowedTypes, true)) {
            throw new BadRequestException('Tipe file tidak diizinkan. Gunakan PDF, JPG, atau PNG.');
        }
    }
}
