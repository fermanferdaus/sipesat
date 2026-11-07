import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, FileUp, PlusCircle, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { FlashAlert } from '@/components/feedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RequirementCreateForm } from '@/features/admin';
import AppLayout from '@/layouts/app-layout';
import type { Service, ServiceRequirement } from '@/types/models';

type Props = {
    service: Service;
    requirements?: ServiceRequirement[];
};

export default function AdminRequirementsIndex({
    service,
    requirements,
}: Props) {
    const [isAdding, setIsAdding] = useState(false);
    const requirementList = requirements ?? service.requirements ?? [];

    const handleDelete = (id: number) => {
        if (confirm('Apakah Anda yakin ingin menghapus persyaratan ini?')) {
            router.delete(`/admin/persyaratan/${id}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Kelola Layanan', href: '/admin/layanan' },
                { title: service.name, href: `/admin/layanan/${service.id}` },
                {
                    title: 'Persyaratan',
                    href: `/admin/layanan/${service.id}/persyaratan`,
                },
            ]}
        >
            <Head title={`Persyaratan Berkas ${service.name} - SIPESAT`} />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <div className="flex items-center gap-2">
                    <Link
                        href={`/admin/layanan/${service.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-blue-700"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Kembali ke Detail Layanan</span>
                    </Link>
                </div>

                <FlashAlert />

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                                Kelola Persyaratan: {service.name}
                            </h1>
                            <Badge
                                variant="outline"
                                className="border-blue-200 bg-blue-50 font-mono text-xs text-blue-700"
                            >
                                {service.code.toUpperCase()}
                            </Badge>
                        </div>
                        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                            Atur dokumen digital yang wajib diunggah pemohon dan
                            berkas fisik yang harus diserahkan saat pengambilan.
                        </p>
                    </div>

                    {!isAdding && (
                        <Button onClick={() => setIsAdding(true)} size="sm">
                            <PlusCircle className="h-4 w-4" />
                            <span>Tambah Syarat Baru</span>
                        </Button>
                    )}
                </div>

                {isAdding && (
                    <RequirementCreateForm
                        serviceId={service.id}
                        onCancel={() => setIsAdding(false)}
                        onSuccess={() => setIsAdding(false)}
                    />
                )}

                {requirementList.length === 0 ? (
                    <div className="rounded-xl border border-gray-200 bg-white py-16 text-center shadow-xs">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                            <FileUp className="h-6 w-6" />
                        </div>
                        <h3 className="mt-3 text-sm font-semibold text-gray-900">
                            Belum ada persyaratan terdaftar
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                            Tambahkan persyaratan agar pemohon mengetahui berkas
                            apa saja yang wajib disiapkan.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {requirementList.map((req) => (
                            <div
                                key={req.id}
                                className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-xs transition hover:border-blue-200 sm:flex-row sm:items-center"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-sm font-semibold text-gray-900">
                                            {req.label}
                                        </span>
                                        {req.is_required ? (
                                            <Badge
                                                variant="outline"
                                                className="border-red-200 bg-red-50 text-[10px] text-red-700"
                                            >
                                                Wajib
                                            </Badge>
                                        ) : (
                                            <Badge
                                                variant="secondary"
                                                className="text-[10px]"
                                            >
                                                Opsional
                                            </Badge>
                                        )}
                                        {req.is_online_upload && (
                                            <Badge
                                                variant="outline"
                                                className="border-blue-200 bg-blue-50 text-[10px] text-blue-700"
                                            >
                                                Upload Online
                                            </Badge>
                                        )}
                                        {req.is_physical_document && (
                                            <Badge
                                                variant="outline"
                                                className="border-green-200 bg-green-50 text-[10px] text-green-700"
                                            >
                                                Dokumen Fisik
                                            </Badge>
                                        )}
                                    </div>

                                    {req.description && (
                                        <p className="mt-1 text-xs text-gray-600">
                                            {req.description}
                                        </p>
                                    )}

                                    <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-gray-400">
                                        {req.allowed_file_types && (
                                            <span>
                                                Format: {req.allowed_file_types}
                                            </span>
                                        )}
                                        {req.max_file_size_kb && (
                                            <span>
                                                Maks:{' '}
                                                {Math.round(
                                                    req.max_file_size_kb / 1024,
                                                )}{' '}
                                                MB
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center">
                                    <Button
                                        onClick={() => handleDelete(req.id)}
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 gap-1 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        <span>Hapus</span>
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
