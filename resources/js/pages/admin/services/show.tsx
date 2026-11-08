import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ListChecks, Settings2 } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Service } from '@/types/models';

type Props = {
    service: Service;
};

export default function AdminShowService({ service }: Props) {
    const statusLabels: Record<string, string> = {
        draft: 'Draft',
        active: 'Aktif',
        inactive: 'Nonaktif',
    };

    const statusColors: Record<string, string> = {
        draft: 'border-gray-200 bg-gray-50 text-gray-700',
        active: 'border-green-200 bg-green-50 text-green-700',
        inactive: 'border-red-200 bg-red-50 text-red-700',
    };

    const fieldTypeLabels: Record<string, string> = {
        text: 'Teks Singkat',
        textarea: 'Teks Panjang',
        select: 'Pilihan Daftar',
        number: 'Angka',
        date: 'Tanggal',
        checkbox: 'Kotak Centang',
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Kelola Layanan', href: '/admin/layanan' },
                { title: service.name, href: `/admin/layanan/${service.id}` },
            ]}
        >
            <Head title={`Detail Layanan ${service.name} - SIPESAT`} />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <div className="flex items-center gap-2">
                    <Link
                        href="/admin/layanan"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-blue-700"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Kembali ke Daftar Layanan</span>
                    </Link>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs sm:p-6">
                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight text-gray-900">
                                    {service.name}
                                </h1>
                                <Badge
                                    variant="outline"
                                    className="border-blue-200 bg-blue-50 font-mono text-xs text-blue-700"
                                >
                                    {service.code.toUpperCase()}
                                </Badge>
                                <Badge
                                    variant="outline"
                                    className={
                                        statusColors[
                                            service.publication_status
                                        ] ?? 'bg-gray-100 text-gray-700'
                                    }
                                >
                                    {statusLabels[service.publication_status] ??
                                        service.publication_status}
                                </Badge>
                                {service.unit && (
                                    <Badge
                                        variant="outline"
                                        className="border-slate-200 bg-slate-50 text-xs text-slate-700"
                                    >
                                        {service.unit}
                                    </Badge>
                                )}
                            </div>
                            <p className="mt-1.5 text-xs text-gray-600 sm:text-sm">
                                {service.description}
                            </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                            <Button asChild size="sm">
                                <Link
                                    href={`/admin/layanan/${service.id}/edit`}
                                >
                                    <Settings2 className="h-3.5 w-3.5" />
                                    <span>Edit Layanan</span>
                                </Link>
                            </Button>
                            <Button asChild variant="outline" size="sm">
                                <Link
                                    href={`/admin/layanan/${service.id}/persyaratan`}
                                >
                                    <ListChecks className="h-3.5 w-3.5" />
                                    <span>Kelola Persyaratan</span>
                                </Link>
                            </Button>
                        </div>
                    </div>

                    {service.source_reference && (
                        <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50/60 p-3 text-xs text-blue-900">
                            <span className="font-semibold text-blue-700">
                                Dasar Regulasi / Rujukan Hukum:
                            </span>{' '}
                            <span>{service.source_reference}</span>
                        </div>
                    )}

                    <div className="mt-5 grid gap-4 text-xs sm:grid-cols-3">
                        <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-3.5">
                            <span className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                                Estimasi Waktu
                            </span>
                            <p className="mt-1 font-medium text-gray-900">
                                {service.estimated_duration ||
                                    'Tidak ditentukan'}
                            </p>
                        </div>
                        <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-3.5">
                            <span className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                                Estimasi Biaya
                            </span>
                            <p className="mt-1 font-medium text-gray-900">
                                {service.estimated_cost || 'Gratis'}
                            </p>
                        </div>
                        <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-3.5">
                            <span className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                                Petunjuk Loket Fisik
                            </span>
                            <p className="mt-1 line-clamp-2 font-medium text-gray-900">
                                {service.pickup_instructions ||
                                    'Sesuai arahan loket'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                        <div>
                            <h2 className="text-sm font-semibold text-gray-900">
                                Berkas & Dokumen Persyaratan
                            </h2>
                            <p className="text-xs text-gray-500">
                                Syarat upload online dan berkas fisik yang wajib
                                dibawa pemohon
                            </p>
                        </div>
                        <Button
                            asChild
                            size="sm"
                            variant="ghost"
                            className="text-xs text-blue-700"
                        >
                            <Link
                                href={`/admin/layanan/${service.id}/persyaratan`}
                            >
                                Kelola Persyaratan
                            </Link>
                        </Button>
                    </div>

                    {!service.requirements ||
                    service.requirements.length === 0 ? (
                        <p className="py-4 text-xs text-gray-500">
                            Belum ada persyaratan terdaftar untuk layanan ini.
                        </p>
                    ) : (
                        <div className="mt-3 divide-y divide-gray-100">
                            {service.requirements.map((req) => (
                                <div
                                    key={req.id}
                                    className="flex items-center justify-between py-3"
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-semibold text-gray-900">
                                                {req.label}
                                            </span>
                                            {req.is_required && (
                                                <Badge
                                                    variant="outline"
                                                    className="border-red-200 bg-red-50 text-[10px] text-red-700"
                                                >
                                                    Wajib
                                                </Badge>
                                            )}
                                        </div>
                                        {req.description && (
                                            <p className="mt-0.5 text-[11px] text-gray-500">
                                                {req.description}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 text-xs">
                                        {req.is_online_upload && (
                                            <Badge
                                                variant="secondary"
                                                className="text-[10px]"
                                            >
                                                Upload Online
                                            </Badge>
                                        )}
                                        {req.is_physical_document && (
                                            <Badge
                                                variant="outline"
                                                className="text-[10px]"
                                            >
                                                Dokumen Fisik
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                        <div>
                            <h2 className="text-sm font-semibold text-gray-900">
                                Kolom Isian Formulir Dinamis
                            </h2>
                            <p className="text-xs text-gray-500">
                                Pertanyaan atau formulir spesifik yang wajib
                                diisi pemohon
                            </p>
                        </div>
                        <Button
                            asChild
                            size="sm"
                            variant="ghost"
                            className="text-xs text-blue-700"
                        >
                            <Link
                                href={`/admin/layanan/${service.id}/persyaratan`}
                            >
                                Kelola Kolom Formulir
                            </Link>
                        </Button>
                    </div>

                    {!service.form_fields ||
                    service.form_fields.length === 0 ? (
                        <p className="py-4 text-xs text-gray-500">
                            Tidak ada kolom formulir khusus tambahan.
                        </p>
                    ) : (
                        <div className="mt-3 divide-y divide-gray-100">
                            {service.form_fields.map((field) => (
                                <div
                                    key={field.id}
                                    className="flex items-center justify-between py-3"
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-semibold text-gray-900">
                                                {field.label}
                                            </span>
                                            {field.is_required && (
                                                <Badge
                                                    variant="outline"
                                                    className="border-red-200 bg-red-50 text-[10px] text-red-700"
                                                >
                                                    Wajib
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="mt-0.5 text-[11px] text-gray-500">
                                            Jenis jawaban:{' '}
                                            {fieldTypeLabels[
                                                field.field_type
                                            ] ?? field.field_type}
                                        </p>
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
