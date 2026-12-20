import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    ExternalLink,
    FileCheck2,
    PackageCheck,
    RotateCcw,
} from 'lucide-react';
import { useState } from 'react';
import { PageHeader, Pagination, SearchInput } from '@/components/common';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BarcodeScannerDialog } from '@/features/staff';
import { useInertiaSearch } from '@/hooks';
import AppLayout from '@/layouts/app-layout';
import { unwrapData } from '@/lib/utils';
import {
    STATUS_COLORS,
    STATUS_LABELS,
    type Application,
    type ApplicationStatus,
    type LaravelPaginator,
} from '@/types/models';

type Props = {
    applications: Application[] | LaravelPaginator<Application>;
    counts: {
        ready: number;
        picked_up: number;
    };
    filters: {
        tab?: string;
        search?: string;
    };
};

export default function StaffPickupsIndex({
    applications,
    counts,
    filters,
}: Props) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';
    const [tab, setTab] = useState(filters.tab ?? 'ready');
    const [search, setSearch] = useState(filters.search ?? '');

    const appList = unwrapData(applications);
    const paginationLinks =
        applications && 'links' in applications
            ? applications.links
            : undefined;

    const { isSearching, submitNow, resetQuery } = useInertiaSearch({
        url: '/petugas/pengambilan',
        search,
        filters: {
            tab: tab || 'ready',
        },
        only: ['applications', 'counts', 'filters'],
        preserveAllValues: true,
    });

    const handleReset = () => {
        setTab('ready');
        setSearch('');
        resetQuery();
    };

    const tabs = [
        {
            key: 'ready',
            label: `Siap Diambil (${counts.ready})`,
        },
        {
            key: 'picked_up',
            label: `Diterima Masyarakat (${counts.picked_up})`,
        },
        {
            key: 'all',
            label: `Semua (${counts.ready + counts.picked_up})`,
        },
    ];

    return (
        <AppLayout
            breadcrumbs={[
                {
                    title: isAdmin ? 'Admin' : 'Petugas',
                    href: isAdmin ? '/admin/dashboard' : '/petugas/dashboard',
                },
                { title: 'Pengambilan Dokumen', href: '/petugas/pengambilan' },
            ]}
        >
            <Head title="Pengambilan Dokumen & Bukti Fisik - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <PageHeader
                    eyebrow="Sentra Pelayanan Loket • Dokumen Jadi"
                    title="Pengambilan Dokumen & Bukti Fisik"
                    description="Pantau dokumen yang sudah siap diambil di loket, lihat salinan surat, dan kelola bukti serah terima fisik kepada masyarakat."
                    actions={
                        <BarcodeScannerDialog triggerClassName="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-blue-700 shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none border-0" />
                    }
                />

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                        <div className="flex flex-wrap gap-2">
                            {tabs.map((t) => (
                                <button
                                    key={t.key}
                                    type="button"
                                    onClick={() => setTab(t.key)}
                                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                                        tab === t.key
                                            ? 'bg-blue-600 text-white shadow-sm'
                                            : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-1 items-center gap-2 lg:max-w-md">
                            <SearchInput
                                value={search}
                                onChange={setSearch}
                                onEnter={submitNow}
                                isLoading={isSearching}
                                placeholder="Cari no. registrasi atau nama pemohon..."
                                className="flex-1"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleReset}
                                disabled={search === '' && tab === 'ready'}
                                className="shrink-0"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>Reset</span>
                            </Button>
                        </div>
                    </div>
                </div>

                {appList.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                            <PackageCheck className="h-6 w-6" />
                        </div>
                        <h3 className="mt-3 text-sm font-semibold text-gray-900">
                            Tidak ada dokumen ditemukan
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                            Belum ada berkas pada tab ini atau sesuai pencarian
                            Anda.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {appList.map((app) => (
                            <div
                                key={app.id}
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] transition hover:border-blue-300"
                            >
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                    <div className="min-w-0 flex-1 space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono text-sm font-bold text-gray-900">
                                                {app.registration_number}
                                            </span>
                                            <span className="text-gray-300">
                                                •
                                            </span>
                                            <span className="text-sm font-medium text-gray-700">
                                                {app.service?.name}
                                            </span>
                                            <Badge
                                                className={`border-0 text-[11px] font-semibold ${
                                                    app.status === 'picked_up'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : (STATUS_COLORS[
                                                              app.status as ApplicationStatus
                                                          ] ??
                                                          'bg-slate-100 text-slate-700')
                                                }`}
                                            >
                                                {STATUS_LABELS[
                                                    app.status as ApplicationStatus
                                                ] ?? app.status}
                                            </Badge>
                                        </div>

                                        <p className="text-xs text-gray-600">
                                            Pemohon:{' '}
                                            <strong className="text-gray-900">
                                                {app.user?.name || 'Masyarakat'}
                                            </strong>{' '}
                                            ({app.user?.email || '-'})
                                        </p>

                                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                            {app.ready_document_path && (
                                                <a
                                                    href={`/petugas/pengajuan/${app.id}/dokumen-siap`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
                                                >
                                                    <FileCheck2 className="h-3 w-3" />
                                                    <span>
                                                        Salinan Surat Tersedia
                                                    </span>
                                                    <ExternalLink className="h-2.5 w-2.5" />
                                                </a>
                                            )}

                                            {app.pickup_record
                                                ?.handover_proof_path && (
                                                <a
                                                    href={`/petugas/pengajuan/${app.id}/bukti-penyerahan`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                                                >
                                                    <CheckCircle2 className="h-3 w-3" />
                                                    <span>
                                                        Bukti Serah Terima
                                                    </span>
                                                    <ExternalLink className="h-2.5 w-2.5" />
                                                </a>
                                            )}

                                            {app.status === 'picked_up' &&
                                                app.pickup_record
                                                    ?.picked_up_at && (
                                                    <span className="text-[11px] text-emerald-700">
                                                        Diterima{' '}
                                                        {new Date(
                                                            app.pickup_record
                                                                .picked_up_at,
                                                        ).toLocaleDateString(
                                                            'id-ID',
                                                            {
                                                                day: 'numeric',
                                                                month: 'long',
                                                                year: 'numeric',
                                                                hour: '2-digit',
                                                                minute: '2-digit',
                                                            },
                                                        )}{' '}
                                                        WIB
                                                    </span>
                                                )}
                                        </div>
                                    </div>

                                    <Button
                                        asChild
                                        size="sm"
                                        className="rounded-full bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700"
                                    >
                                        <Link
                                            href={`/petugas/pengajuan/${app.id}`}
                                        >
                                            <span>
                                                {app.status ===
                                                'ready_for_pickup'
                                                    ? 'Proses Penyerahan'
                                                    : 'Lihat Detail & Dokumen'}
                                            </span>
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        ))}

                        <Pagination links={paginationLinks} />
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
