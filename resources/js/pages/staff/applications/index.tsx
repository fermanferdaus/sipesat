import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, FileText, Filter, RotateCcw, Search } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Pagination } from '@/components/common';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { unwrapData } from '@/lib/utils';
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
        service?: string;
        search?: string;
    };
    services: Array<{ id: number; code: string; name: string }>;
};

export default function StaffApplicationsIndex({
    applications,
    filters,
    services,
}: Props) {
    const [status, setStatus] = useState(filters.status ?? '');
    const [service, setService] = useState(filters.service ?? '');
    const [search, setSearch] = useState(filters.search ?? '');

    const appList = unwrapData(applications);
    const paginationLinks =
        applications && 'links' in applications
            ? applications.links
            : undefined;

    const handleFilter = () => {
        router.get(
            '/petugas/pengajuan',
            {
                status: status && status !== 'all' ? status : undefined,
                service: service && service !== 'all' ? service : undefined,
                search: search || undefined,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleReset = () => {
        setStatus('');
        setService('');
        setSearch('');
        router.get('/petugas/pengajuan');
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Petugas', href: '/petugas/dashboard' },
                { title: 'Antrean Pengajuan', href: '/petugas/pengajuan' },
            ]}
        >
            <Head title="Antrean Pengajuan - Petugas SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-1">
                    <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                        Antrean Verifikasi Surat
                    </h1>
                    <p className="text-xs text-gray-500 sm:text-sm">
                        Daftar seluruh berkas permohonan masyarakat yang perlu
                        diverifikasi dan diproses oleh loket.
                    </p>
                </div>

                {/* Filters */}
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="relative flex-1">
                            <Search className="absolute top-2.5 left-3 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Cari nomor registrasi..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9 text-xs sm:text-sm"
                            />
                        </div>

                        <Select
                            value={status || 'all'}
                            onValueChange={(val) =>
                                setStatus(val === 'all' ? '' : val)
                            }
                        >
                            <SelectTrigger className="text-xs sm:text-sm">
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
                            value={service || 'all'}
                            onValueChange={(val) =>
                                setService(val === 'all' ? '' : val)
                            }
                        >
                            <SelectTrigger className="text-xs sm:text-sm">
                                <SelectValue placeholder="Semua Layanan" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    Semua Layanan
                                </SelectItem>
                                {services.map((svc) => (
                                    <SelectItem key={svc.id} value={svc.code}>
                                        {svc.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                        <Button
                            onClick={handleFilter}
                            size="sm"
                            className="gap-1.5 bg-blue-700 text-white hover:bg-blue-800"
                        >
                            <Filter className="h-3.5 w-3.5" />
                            <span>Terapkan Filter</span>
                        </Button>
                        <Button
                            onClick={handleReset}
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Reset</span>
                        </Button>
                    </div>
                </div>

                {/* Queue List */}
                {appList.length === 0 ? (
                    <div className="rounded-xl border border-gray-200 bg-white py-16 text-center shadow-xs">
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
                                className="block rounded-xl border border-gray-200 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-sm"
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
                                            Diajukan pada{' '}
                                            {new Date(
                                                app.created_at,
                                            ).toLocaleDateString('id-ID', {
                                                day: 'numeric',
                                                month: 'long',
                                                year: 'numeric',
                                            })}
                                        </p>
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
