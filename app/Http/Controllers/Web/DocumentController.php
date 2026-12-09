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

        $applicantName = Str::slug((string) ($document->application->user->name ?? 'pemohon'));
        $filename = Str::slug($this->getDocumentBasename($document))
            .'_'.$applicantName
            .'.'.$this->getExtension($document);

        if ($request->boolean('preview')) {
            return response()->stream(
                fn () => print ($this->documentService->getFileContent($document)),
                200,
                [
                    'Content-Type' => $document->mime_type,
                    'Content-Disposition' => 'inline; filename="'.$filename.'"',
                ],
            );
        }

        return response()->streamDownload(
            fn () => print ($this->documentService->getFileContent($document)),
            $filename,
            ['Content-Type' => $document->mime_type],
        );
    }

    private function getDocumentBasename(ApplicationDocument $document): string
    {
        $label = $document->requirement?->label;

        if ($label === null) {
            return Str::slug($document->application->service->code);
        }

        $label = preg_replace('/\s*\(.*$/', '', $label) ?? $label;
        $label = preg_replace('/^(Pindaian|Salinan|Fotokopi|Bukti)\s+/i', '', $label) ?? $label;
        $label = trim($label, " \t\n\r\0\x0B/");
        $label = str_replace(['/', '\\'], '-', $label);

        return $label !== '' ? $label : Str::slug($document->application->service->code);
    }

    private function getExtension(ApplicationDocument $document): string
    {
        if (! str_contains($document->original_filename, '.')) {
            return 'bin';
        }

        return Str::afterLast($document->original_filename, '.');
    }
}
