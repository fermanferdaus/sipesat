import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, FileText, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { PageHeader, Pagination, SearchInput } from '@/components/common';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useInertiaSearch } from '@/hooks';
import { unwrapData } from '@/lib/utils';
import { BarcodeScannerDialog } from '@/features/staff';
import {
    STATUS_LABELS,
    STATUS_COLORS,
    type Application,
    type ApplicationStatus,
    type LaravelPaginator,
} from '@/types/models';

type Props = {
    applications: Application[] | LaravelPaginator<Application>;
    filters: {
        status?: ApplicationStatus;
        service_id?: string;
        search?: string;
    };
    services: Array<{ id: number; code: string; name: string }>;
};

export default function StaffApplicationsIndex({
    applications,
    filters,
    services,
}: Props) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';
    const [status, setStatus] = useState(filters.status ?? '');
    const [serviceId, setServiceId] = useState(filters.service_id ?? '');
    const [search, setSearch] = useState(filters.search ?? '');

    const appList = unwrapData(applications);
    const paginationLinks =
        applications && 'links' in applications
            ? applications.links
            : undefined;

    const { isSearching, submitNow, resetQuery } = useInertiaSearch({
        url: '/petugas/pengajuan',
        search,
        filters: {
            status: status || undefined,
            service_id: serviceId ? String(serviceId) : undefined,
        },
        only: ['applications', 'filters'],
    });

    const handleReset = () => {
        setStatus('');
        setServiceId('');
        setSearch('');
        resetQuery();
    };

    return (
        <AppLayout
            breadcrumbs={[
                {
                    title: isAdmin ? 'Admin' : 'Petugas',
                    href: isAdmin ? '/admin/dashboard' : '/petugas/dashboard',
                },
                { title: 'Antrean Pengajuan', href: '/petugas/pengajuan' },
            ]}
        >
            <Head title="Antrean Pengajuan - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <PageHeader
                    eyebrow="Sentra Pelayanan Loket"
                    title="Antrean Verifikasi Surat"
                    description="Daftar seluruh berkas permohonan masyarakat yang perlu diverifikasi dan diproses oleh loket."
                    actions={
                        <BarcodeScannerDialog triggerClassName="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-blue-700 shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none border-0" />
                    }
                />
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                        <SearchInput
                            className="flex-1"
                            placeholder="Cari nomor registrasi..."
                            value={search}
                            onChange={setSearch}
                            onEnter={submitNow}
                            isLoading={isSearching}
                        />

                        <Select
                            value={status || 'all'}
                            onValueChange={(val) =>
                                setStatus(val === 'all' ? '' : val)
                            }
                        >
                            <SelectTrigger className="w-full text-xs sm:text-sm lg:w-52">
                                <SelectValue placeholder="Semua Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    Semua Status
                                </SelectItem>
                                {Object.entries(STATUS_LABELS).map(([k, v]) => (
                                    <SelectItem key={k} value={k}>
                                        {v}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select
                            value={serviceId ? String(serviceId) : 'all'}
                            onValueChange={(val) =>
                                setServiceId(val === 'all' ? '' : val)
                            }
                        >
                            <SelectTrigger className="w-full text-xs sm:text-sm lg:w-56">
                                <SelectValue placeholder="Semua Layanan" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    Semua Layanan
                                </SelectItem>
                                {services.map((svc) => (
                                    <SelectItem
                                        key={svc.id}
                                        value={String(svc.id)}
                                    >
                                        {svc.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Button
                            type="button"
                            onClick={handleReset}
                            variant="outline"
                            disabled={
                                search === '' &&
                                status === '' &&
                                serviceId === ''
                            }
                            className="shrink-0"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Reset</span>
                        </Button>
                    </div>
                </div>
                {appList.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                            <FileText className="h-6 w-6" />
                        </div>
                        <h3 className="mt-3 text-sm font-semibold text-gray-900">
                            Tidak ada berkas ditemukan
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                            Tidak ada permohonan yang sesuai kriteria filter
                            saat ini.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {appList.map((app) => (
                            <Link
                                key={app.id}
                                href={`/petugas/pengajuan/${app.id}`}
                                className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] transition hover:-translate-y-0.5 hover:border-blue-400"
                            >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono text-sm font-bold text-gray-900">
                                                {app.registration_number}
                                            </span>
                                            <span className="text-gray-300">
                                                •
                                            </span>
                                            <span className="text-sm font-medium text-gray-700">
                                                {app.service?.name}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs text-gray-500">
                                            Pemohon:{' '}
                                            <span className="font-semibold text-gray-700">
                                                {app.user?.name || 'Masyarakat'}
                                            </span>{' '}
                                            • Diajukan pada{' '}
                                            {new Date(
                                                app.created_at,
                                            ).toLocaleDateString('id-ID', {
                                                day: 'numeric',
                                                month: 'long',
                                                year: 'numeric',
                                            })}
                                        </p>
                                        {app.status === 'picked_up' && (
                                            <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                                <span>
                                                    Dokumen sudah diterima oleh
                                                    masyarakat
                                                    {app.pickup_record
                                                        ?.picked_up_at
                                                        ? ` pada ${new Date(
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
                                                          )} WIB`
                                                        : ''}
                                                </span>
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Badge
                                            className={
                                                STATUS_COLORS[
                                                    app.status as ApplicationStatus
                                                ]
                                            }
                                        >
                                            {STATUS_LABELS[
                                                app.status as ApplicationStatus
                                            ] ?? app.status}
                                        </Badge>
                                        <ArrowRight className="hidden h-4 w-4 text-gray-400 sm:block" />
                                    </div>
                                </div>
                            </Link>
                        ))}

                        <Pagination links={paginationLinks} />
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
