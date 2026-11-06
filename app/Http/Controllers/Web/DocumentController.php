<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\ApplicationDocument;
use App\Services\Application\DocumentService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DocumentController extends Controller
{
    public function __construct(
        private readonly DocumentService $documentService,
    ) {}

    public function show(Request $request, ApplicationDocument $document): StreamedResponse
    {
        $this->documentService->getAuthorizedDocument($document, $request->user());

        return response()->streamDownload(
            fn () => print ($this->documentService->getFileContent($document)),
            $this->getDocumentBasename($document)
                .'-'.Str::slug($document->application->user->name)
                .'.'.$this->getExtension($document),
            ['Content-Type' => $document->mime_type],
        );
    }

    private function getDocumentBasename(ApplicationDocument $document): string
    {
        $requirementLabel = $document->requirement?->label;

        return $requirementLabel !== null
            ? Str::slug($requirementLabel)
            : Str::slug($document->application->service->code);
    }

    private function getExtension(ApplicationDocument $document): string
    {
        if (! str_contains($document->original_filename, '.')) {
            return 'bin';
        }

        return Str::afterLast($document->original_filename, '.');
    }
}
