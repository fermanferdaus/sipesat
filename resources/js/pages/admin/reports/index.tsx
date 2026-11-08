import { Head, router, usePage } from '@inertiajs/react';
import { FileText, Filter, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    generateReportPdf,
    ReportSummarySections,
    type ReportApplicationItem,
    type ReportStatsData,
} from '@/features/admin';
import AppLayout from '@/layouts/app-layout';
import { STATUS_LABELS, type ApplicationStatus } from '@/types/models';

type Props = {
    report: ReportStatsData;
    applications?: ReportApplicationItem[];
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
    applications = [],
    filters,
    services,
}: Props) {
    const page = usePage<any>();
    const authUser = page.props.auth?.user;
    const isStaff = authUser?.role === 'petugas';
    const basePath = isStaff ? '/petugas/laporan' : '/admin/laporan';
    const dashboardPath = isStaff ? '/petugas/dashboard' : '/admin/dashboard';
    const roleTitle = isStaff ? 'Petugas' : 'Admin';

    const [dateFrom, setDateFrom] = useState(filters.dateFrom ?? '');
    const [dateTo, setDateTo] = useState(filters.dateTo ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [service, setService] = useState(filters.service ?? '');
    const [isPrinting, setIsPrinting] = useState(false);

    const handlePrint = async () => {
        setIsPrinting(true);
        try {
            await generateReportPdf({
                applications,
                dateFrom,
                dateTo,
                service,
                status,
                services,
                roleTitle,
                signerName: authUser?.name || roleTitle,
            });
        } finally {
            setIsPrinting(false);
        }
    };

    const handleFilter = () => {
        router.get(
            basePath,
            {
                from: dateFrom || undefined,
                to: dateTo || undefined,
                status: status && status !== 'all' ? status : undefined,
                service_id: service && service !== 'all' ? service : undefined,
            },
            { preserveState: true },
        );
    };

    const handleReset = () => {
        setDateFrom('');
        setDateTo('');
        setStatus('');
        setService('');
        router.get(basePath);
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: roleTitle, href: dashboardPath },
                { title: 'Laporan', href: basePath },
            ]}
        >
            <Head title="Laporan Statistik Pelayanan - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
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
                        onClick={handlePrint}
                        disabled={isPrinting}
                        size="sm"
                        className="gap-1.5"
                    >
                        <FileText className="h-4 w-4" />
                        <span>
                            {isPrinting ? 'Menyiapkan PDF...' : 'Cetak PDF'}
                        </span>
                    </Button>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-700">
                                Dari Tanggal
                            </label>
                            <Input
                                type="date"
                                value={dateFrom}
                                onChange={(e) => setDateFrom(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-700">
                                Sampai Tanggal
                            </label>
                            <Input
                                type="date"
                                value={dateTo}
                                onChange={(e) => setDateTo(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-700">
                                Filter Status
                            </label>
                            <Select
                                value={status || 'all'}
                                onValueChange={(val) =>
                                    setStatus(val === 'all' ? '' : val)
                                }
                            >
                                <SelectTrigger>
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
                        <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-700">
                                Jenis Layanan
                            </label>
                            <Select
                                value={service || 'all'}
                                onValueChange={(val) =>
                                    setService(val === 'all' ? '' : val)
                                }
                            >
                                <SelectTrigger>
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
                        </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                        <Button
                            onClick={handleFilter}
                            size="sm"
                            className="gap-1.5"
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

                <ReportSummarySections
                    report={report}
                    applications={applications}
                />
            </div>
        </AppLayout>
    );
}
