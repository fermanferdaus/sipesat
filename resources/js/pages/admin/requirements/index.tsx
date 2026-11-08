import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Edit2,
    FileUp,
    ListChecks,
    PlusCircle,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/common';
import { FlashAlert } from '@/components/feedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FormFieldCreateForm, RequirementCreateForm } from '@/features/admin';
import AppLayout from '@/layouts/app-layout';
import type {
    Service,
    ServiceFormField,
    ServiceRequirement,
} from '@/types/models';

type Props = {
    service: Service;
    requirements?: ServiceRequirement[];
    formFields?: ServiceFormField[];
};

const FIELD_TYPE_LABELS: Record<string, string> = {
    text: 'Teks Singkat',
    textarea: 'Teks Panjang',
    select: 'Pilihan Daftar',
    number: 'Angka',
    date: 'Tanggal',
    checkbox: 'Kotak Centang',
};

export default function AdminRequirementsIndex({
    service,
    requirements,
    formFields,
}: Props) {
    const [isAdding, setIsAdding] = useState(false);
    const [editingRequirement, setEditingRequirement] =
        useState<ServiceRequirement | null>(null);
    const [isAddingField, setIsAddingField] = useState(false);
    const [editingField, setEditingField] = useState<ServiceFormField | null>(
        null,
    );

    const requirementList = requirements ?? service.requirements ?? [];
    const formFieldList = formFields ?? service.form_fields ?? [];

    const handleDelete = (id: number) => {
        if (confirm('Apakah Anda yakin ingin menghapus persyaratan ini?')) {
            router.delete(`/admin/persyaratan/${id}`, {
                preserveScroll: true,
            });
        }
    };

    const handleDeleteField = (id: number) => {
        if (confirm('Apakah Anda yakin ingin menghapus kolom formulir ini?')) {
            router.delete(`/admin/form-fields/${id}`, {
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
                    title: 'Persyaratan & Formulir',
                    href: `/admin/layanan/${service.id}/persyaratan`,
                },
            ]}
        >
            <Head title={`Persyaratan Berkas ${service.name} - SIPESAT`} />

            <div className="flex-1 space-y-8 p-4 md:p-6 lg:p-8">
                <PageHeader
                    eyebrow={`Konfigurasi Dokumen & Formulir • ${service.unit || 'Umum'}`}
                    title={`Persyaratan & Formulir: ${service.name}`}
                    badge={
                        <span className="rounded-full border border-white/30 bg-white/20 px-3 py-0.5 font-mono text-xs font-bold tracking-wider text-white uppercase">
                            {service.code.toUpperCase()}
                        </span>
                    }
                    description="Atur dokumen digital yang wajib diunggah pemohon serta kolom isian formulir dinamis per jenis layanan kepolisian."
                    actions={
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="rounded-full border border-white/40 bg-blue-700/60 text-xs font-semibold text-white hover:bg-white hover:text-blue-700"
                        >
                            <Link
                                href={`/admin/layanan/${service.id}`}
                                className="gap-1.5"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                <span>Kembali ke Detail Layanan</span>
                            </Link>
                        </Button>
                    }
                />

                <FlashAlert />

                <div className="space-y-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-bold tracking-tight text-gray-900">
                                Berkas Persyaratan Pemohon
                            </h2>
                            <p className="mt-0.5 text-xs text-gray-500">
                                Atur dokumen digital yang wajib diunggah pemohon
                                dan berkas fisik yang harus diserahkan saat
                                pengambilan.
                            </p>
                        </div>

                        {!isAdding && !editingRequirement && (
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

                    {editingRequirement && (
                        <RequirementCreateForm
                            key={editingRequirement.id}
                            serviceId={service.id}
                            requirement={editingRequirement}
                            onCancel={() => setEditingRequirement(null)}
                            onSuccess={() => setEditingRequirement(null)}
                        />
                    )}

                    {requirementList.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                                <FileUp className="h-6 w-6" />
                            </div>
                            <h3 className="mt-3 text-sm font-semibold text-gray-900">
                                Belum ada persyaratan terdaftar
                            </h3>
                            <p className="mt-1 text-xs text-gray-500">
                                Tambahkan persyaratan agar pemohon mengetahui
                                berkas apa saja yang wajib disiapkan.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {requirementList.map((req) => (
                                <div
                                    key={req.id}
                                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] transition hover:-translate-y-0.5 hover:border-blue-400 sm:flex-row sm:items-center"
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
                                            <span>
                                                Urutan: #{req.sort_order}
                                            </span>
                                            {req.allowed_file_types && (
                                                <span>
                                                    Format:{' '}
                                                    {req.allowed_file_types}
                                                </span>
                                            )}
                                            {req.max_file_size_kb && (
                                                <span>
                                                    Maks:{' '}
                                                    {Math.round(
                                                        req.max_file_size_kb /
                                                            1024,
                                                    )}{' '}
                                                    MB
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-2">
                                        <Button
                                            onClick={() => {
                                                setIsAdding(false);
                                                setEditingRequirement(req);
                                            }}
                                            variant="outline"
                                            size="sm"
                                            className="h-8 gap-1 text-xs"
                                        >
                                            <Edit2 className="h-3.5 w-3.5" />
                                            <span>Edit</span>
                                        </Button>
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

                <div className="space-y-4 border-t border-gray-200 pt-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-bold tracking-tight text-gray-900 sm:text-xl">
                                Kolom Isian Formulir Dinamis
                            </h2>
                            <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">
                                Pertanyaan spesifik yang wajib diisi pemohon
                                saat mengajukan layanan ini.
                            </p>
                        </div>

                        {!isAddingField && !editingField && (
                            <Button
                                onClick={() => setIsAddingField(true)}
                                size="sm"
                                variant="outline"
                            >
                                <PlusCircle className="h-4 w-4" />
                                <span>Tambah Kolom Formulir</span>
                            </Button>
                        )}
                    </div>

                    {isAddingField && (
                        <FormFieldCreateForm
                            serviceId={service.id}
                            onCancel={() => setIsAddingField(false)}
                            onSuccess={() => setIsAddingField(false)}
                        />
                    )}

                    {editingField && (
                        <FormFieldCreateForm
                            key={editingField.id}
                            serviceId={service.id}
                            formField={editingField}
                            onCancel={() => setEditingField(null)}
                            onSuccess={() => setEditingField(null)}
                        />
                    )}

                    {formFieldList.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                                <ListChecks className="h-5 w-5" />
                            </div>
                            <h3 className="mt-2.5 text-sm font-semibold text-gray-900">
                                Belum ada kolom formulir khusus
                            </h3>
                            <p className="mt-1 text-xs text-gray-500">
                                Tambahkan pertanyaan dinamis jika layanan ini
                                membutuhkan data tambahan dari pemohon.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {formFieldList.map((field) => (
                                <div
                                    key={field.id}
                                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] transition hover:-translate-y-0.5 hover:border-blue-400 sm:flex-row sm:items-center"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-sm font-semibold text-gray-900">
                                                {field.label}
                                            </span>
                                            {field.is_required ? (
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
                                            <Badge
                                                variant="outline"
                                                className="text-[10px]"
                                            >
                                                {FIELD_TYPE_LABELS[
                                                    field.field_type
                                                ] ?? field.field_type}
                                            </Badge>
                                        </div>
                                        <p className="mt-1 text-[11px] text-gray-500">
                                            Urutan: #{field.sort_order}
                                        </p>
                                        {Array.isArray(field.options) &&
                                            field.options.length > 0 && (
                                                <p className="mt-1 text-xs text-gray-600">
                                                    Opsi:{' '}
                                                    {field.options.join(', ')}
                                                </p>
                                            )}
                                    </div>

                                    <div className="flex shrink-0 items-center gap-2">
                                        <Button
                                            onClick={() => {
                                                setIsAddingField(false);
                                                setEditingField(field);
                                            }}
                                            variant="outline"
                                            size="sm"
                                            className="h-8 gap-1 text-xs"
                                        >
                                            <Edit2 className="h-3.5 w-3.5" />
                                            <span>Edit</span>
                                        </Button>
                                        <Button
                                            onClick={() =>
                                                handleDeleteField(field.id)
                                            }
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
            </div>
        </AppLayout>
    );
}
