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
            Str::beforeLast(basename($document->storage_path), '.enc')
                .(str_contains($document->original_filename, '.')
                    ? '.'.Str::afterLast($document->original_filename, '.')
                    : ''),
            ['Content-Type' => $document->mime_type],
        );
    }
}
