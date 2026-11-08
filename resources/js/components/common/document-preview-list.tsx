import { Download, Eye, FileText } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { ApplicationDocument } from '@/types/models';

type Props = {
    documents?: ApplicationDocument[];
    title?: string;
    description?: string;
    emptyText?: string;
};

export default function DocumentPreviewList({
    documents = [],
    title = 'Berkas Terlampir',
    description = 'Pemeriksaan kelayakan dan keabsahan dokumen persyaratan',
    emptyText = 'Tidak ada dokumen digital terlampir.',
}: Props) {
    const [previewDoc, setPreviewDoc] = useState<ApplicationDocument | null>(
        null,
    );

    return (
        <>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-6">
                <div className="border-b border-slate-100 pb-3">
                    <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                        {title}
                    </h2>
                    <p className="text-xs text-slate-500">{description}</p>
                </div>

                {documents.length === 0 ? (
                    <p className="py-5 text-xs text-slate-500">{emptyText}</p>
                ) : (
                    <div className="mt-3 divide-y divide-slate-100">
                        {documents.map((doc) => (
                            <div
                                key={doc.id}
                                className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                                        <FileText className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-900 sm:text-sm">
                                            {doc.requirement?.label ||
                                                `Dokumen #${doc.id}`}
                                        </p>
                                        <p className="font-mono text-[11px] text-slate-400">
                                            {Math.round(doc.file_size / 1024)}{' '}
                                            KB
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={() => setPreviewDoc(doc)}
                                    >
                                        <Eye className="h-3.5 w-3.5" />
                                        <span>Lihat Preview</span>
                                    </Button>
                                    <Button asChild variant="outline" size="sm">
                                        <a
                                            href={`/dokumen/${doc.id}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <Download className="h-3.5 w-3.5" />
                                            <span>Unduh Berkas</span>
                                        </a>
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <Dialog
                open={!!previewDoc}
                onOpenChange={(open) => !open && setPreviewDoc(null)}
            >
                <DialogContent className="max-w-4xl sm:max-w-4xl">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-slate-900">
                            {previewDoc?.requirement?.label ||
                                `Dokumen #${previewDoc?.id}`}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500">
                            {previewDoc?.original_filename} (
                            {previewDoc
                                ? Math.round(previewDoc.file_size / 1024)
                                : 0}{' '}
                            KB)
                        </DialogDescription>
                    </DialogHeader>

                    {previewDoc && (
                        <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-2">
                            {previewDoc.mime_type?.startsWith('image/') ? (
                                <img
                                    src={`/dokumen/${previewDoc.id}?preview=1`}
                                    alt={
                                        previewDoc.requirement?.label ||
                                        'Preview Dokumen'
                                    }
                                    className="mx-auto max-h-[70vh] w-auto rounded-lg object-contain"
                                />
                            ) : previewDoc.mime_type === 'application/pdf' ||
                              previewDoc.original_filename
                                  ?.toLowerCase()
                                  .endsWith('.pdf') ? (
                                <iframe
                                    src={`/dokumen/${previewDoc.id}?preview=1`}
                                    title={
                                        previewDoc.requirement?.label ||
                                        'Preview PDF'
                                    }
                                    className="h-[70vh] w-full rounded-lg bg-white"
                                />
                            ) : (
                                <div className="py-12 text-center text-xs text-slate-600">
                                    Format berkas ini tidak mendukung pratinjau
                                    langsung di layar. Silakan unduh berkas
                                    untuk melihat isinya.
                                </div>
                            )}
                        </div>
                    )}

                    {previewDoc && (
                        <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                            <Button asChild variant="outline" size="sm">
                                <a
                                    href={`/dokumen/${previewDoc.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <Download className="h-3.5 w-3.5" />
                                    <span>Unduh Berkas</span>
                                </a>
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => setPreviewDoc(null)}
                            >
                                Tutup Preview
                            </Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
