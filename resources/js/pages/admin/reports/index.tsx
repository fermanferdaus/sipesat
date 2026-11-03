import { Head, router } from '@inertiajs/react';
import { Download, Filter, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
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
import { STATUS_LABELS, type ApplicationStatus } from '@/types/models';

type ReportData = {
    total: number;
    byStatus: Record<ApplicationStatus, number>;
    byService: Array<{ service: string; count: number }>;
    recentApplications: Array<{
        id: number;
        registration_number: string;
        service_name: string;
        status: ApplicationStatus;
        created_at: string;
    }>;
};

type Props = {
    report: ReportData;
    filters: {
        dateFrom?: string;
        dateTo?: string;
        status?: ApplicationStatus;
        service?: string;
    };
    services: Array<{ id: number; code: string; name: string }>;
};

export default function AdminReportsIndex({
    report,
    filters,
    services,
}: Props) {
    const [dateFrom, setDateFrom] = useState(filters.dateFrom ?? '');
    const [dateTo, setDateTo] = useState(filters.dateTo ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [service, setService] = useState(filters.service ?? '');

    const handleFilter = () => {
        router.get(
            '/admin/laporan',
            {
                dateFrom: dateFrom || undefined,
                dateTo: dateTo || undefined,
                status: status && status !== 'all' ? status : undefined,
                service: service && service !== 'all' ? service : undefined,
            },
            { preserveState: true },
        );
    };

    const handleReset = () => {
        setDateFrom('');
        setDateTo('');
        setStatus('');
        setService('');
        router.get('/admin/laporan');
    };

    const handleExport = () => {
        window.open(
            `/admin/laporan/ekspor?dateFrom=${dateFrom}&dateTo=${dateTo}&status=${status}&service=${service}`,
            '_blank',
        );
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Laporan', href: '/admin/laporan' },
            ]}
        >
            <Head title="Laporan Statistik Pelayanan - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                            Laporan & Statistik Pelayanan
                        </h1>
                        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                            Rekapitulasi volume pemohon, sebaran status
                            pengajuan, dan utilisasi layanan kepolisian.
                        </p>
                    </div>

                    <Button
                        onClick={handleExport}
                        variant="outline"
                        size="sm"
                        className="gap-1.5 hover:border-blue-300"
                    >
                        <Download className="h-4 w-4" />
                        <span>Ekspor CSV</span>
                    </Button>
                </div>

                {/* Filter Card */}
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <label className="text-xs font-semibold text-gray-700">
                                Dari Tanggal
                            </label>
                            <Input
                                type="date"
                                value={dateFrom}
                                onChange={(e) => setDateFrom(e.target.value)}
                                className="mt-1 text-xs sm:text-sm"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-gray-700">
                                Sampai Tanggal
                            </label>
                            <Input
                                type="date"
                                value={dateTo}
                                onChange={(e) => setDateTo(e.target.value)}
                                className="mt-1 text-xs sm:text-sm"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-gray-700">
                                Filter Status
                            </label>
                            <Select
                                value={status || 'all'}
                                onValueChange={(val) =>
                                    setStatus(val === 'all' ? '' : val)
                                }
                            >
                                <SelectTrigger className="mt-1 text-xs sm:text-sm">
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Status
                                    </SelectItem>
                                    {Object.entries(STATUS_LABELS).map(
                                        ([k, v]) => (
                                            <SelectItem key={k} value={k}>
                                                {v}
                                            </SelectItem>
                                        ),
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-gray-700">
                                Jenis Layanan
                            </label>
                            <Select
                                value={service || 'all'}
                                onValueChange={(val) =>
                                    setService(val === 'all' ? '' : val)
                                }
                            >
                                <SelectTrigger className="mt-1 text-xs sm:text-sm">
                                    <SelectValue placeholder="Semua Layanan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Layanan
                                    </SelectItem>
                                    {services.map((svc) => (
                                        <SelectItem
                                            key={svc.id}
                                            value={svc.code}
                                        >
                                            {svc.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3">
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

                {/* Primary Metrics */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                        <span className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
                            Total Berkas Masuk
                        </span>
                        <p className="mt-2 text-3xl font-extrabold text-gray-900">
                            {report.total}
                        </p>
                        <p className="mt-1 text-[11px] text-gray-400">
                            Periode yang difilter
                        </p>
                    </div>
                    <div className="rounded-xl border border-green-100 bg-green-50/40 p-5 shadow-xs">
                        <span className="text-xs font-semibold tracking-wide text-green-700 uppercase">
                            Terverifikasi & Selesai
                        </span>
                        <p className="mt-2 text-3xl font-extrabold text-green-700">
                            {(report.byStatus.verified ?? 0) +
                                (report.byStatus.ready_for_pickup ?? 0) +
                                (report.byStatus.picked_up ?? 0)}
                        </p>
                        <p className="mt-1 text-[11px] text-green-600/80">
                            Lolos syarat administrasi
                        </p>
                    </div>
                    <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-5 shadow-xs">
                        <span className="text-xs font-semibold tracking-wide text-blue-700 uppercase">
                            Fisik Diserahkan
                        </span>
                        <p className="mt-2 text-3xl font-extrabold text-blue-700">
                            {report.byStatus.picked_up ?? 0}
                        </p>
                        <p className="mt-1 text-[11px] text-blue-600/80">
                            Tuntas diambil di loket polres
                        </p>
                    </div>
                </div>

                {/* Per-Status Breakdown */}
                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                        <div className="border-b border-gray-100 pb-3">
                            <h2 className="text-sm font-semibold text-gray-900">
                                Distribusi Berdasarkan Status
                            </h2>
                            <p className="text-xs text-gray-500">
                                Jumlah pengajuan pada setiap tahap siklus
                            </p>
                        </div>
                        <div className="mt-4 space-y-2.5">
                            {Object.entries(report.byStatus).map(
                                ([st, count]) => (
                                    <div
                                        key={st}
                                        className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50/50 p-3"
                                    >
                                        <span className="text-xs font-medium text-gray-700">
                                            {STATUS_LABELS[
                                                st as ApplicationStatus
                                            ] ?? st}
                                        </span>
                                        <Badge
                                            variant="outline"
                                            className="font-mono text-xs font-bold"
                                        >
                                            {count}
                                        </Badge>
                                    </div>
                                ),
                            )}
                        </div>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                        <div className="border-b border-gray-100 pb-3">
                            <h2 className="text-sm font-semibold text-gray-900">
                                Distribusi Berdasarkan Layanan
                            </h2>
                            <p className="text-xs text-gray-500">
                                Surat yang paling banyak diajukan oleh
                                masyarakat
                            </p>
                        </div>
                        <div className="mt-4 space-y-2.5">
                            {report.byService.map((item, i) => (
                                <div
                                    key={i}
                                    className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50/50 p-3"
                                >
                                    <span className="text-xs font-medium text-gray-700">
                                        {item.service}
                                    </span>
                                    <Badge
                                        variant="outline"
                                        className="border-blue-200 font-mono text-xs font-bold text-blue-700"
                                    >
                                        {item.count} berkas
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
