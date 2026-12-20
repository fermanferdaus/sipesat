import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    BarChart3,
    CheckCircle2,
    Clock,
    CreditCard,
    FileCheck,
    ListFilter,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { PageHeader } from '@/components/common';
import { Button } from '@/components/ui/button';
import {
    ApplicationTrendChart,
    BarcodeScannerDialog,
    RecentApplicationsCard,
    StatusDistributionChart,
    type DailyTrendPoint,
    type RecentApplicationSummary,
} from '@/features/staff';

type Props = {
    statusCounts: Record<string, number>;
    paymentSummary?: {
        paid_count: number;
        paid_revenue: number;
        pending_count: number;
    };
    dailyTrend?: DailyTrendPoint[];
    recentApplications?: RecentApplicationSummary[];
};

export default function StaffDashboard({
    statusCounts,
    paymentSummary,
    dailyTrend = [],
    recentApplications = [],
}: Props) {
    const activeWorkload =
        (statusCounts.awaiting_payment ?? 0) +
        (statusCounts.pending_verification ?? 0) +
        (statusCounts.needs_correction ?? 0) +
        (statusCounts.verified ?? 0) +
        (statusCounts.processing ?? 0) +
        (statusCounts.ready_for_pickup ?? 0);

    const highlights = [
        {
            key: 'pending_verification',
            label: 'Menunggu Verifikasi',
            desc: 'Berkas masuk belum diperiksa',
            icon: Clock,
            border: 'border-blue-200',
            bg: 'bg-blue-50/40',
            textColor: 'text-blue-700',
        },
        {
            key: 'needs_correction',
            label: 'Perlu Perbaikan',
            desc: 'Menunggu pemohon revisi berkas',
            icon: AlertCircle,
            border: 'border-amber-200',
            bg: 'bg-amber-50/40',
            textColor: 'text-amber-700',
        },
        {
            key: 'processing',
            label: 'Sedang Diproses',
            desc: 'Verifikasi lolos, dalam pencetakan',
            icon: FileCheck,
            border: 'border-indigo-200',
            bg: 'bg-indigo-50/40',
            textColor: 'text-indigo-700',
        },
        {
            key: 'ready_for_pickup',
            label: 'Siap Diambil di Loket',
            desc: 'Surat jadi, pemohon dipanggil',
            icon: CheckCircle2,
            border: 'border-green-200',
            bg: 'bg-green-50/40',
            textColor: 'text-green-700',
        },
    ];

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Petugas', href: '/petugas/dashboard' },
                { title: 'Dashboard', href: '/petugas/dashboard' },
            ]}
        >
            <Head title="Dashboard Petugas - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <PageHeader
                    eyebrow="Sentra Pelayanan Loket"
                    title="Dashboard Petugas Pelayanan"
                    description="Kelola alur pemeriksaan, verifikasi syarat, hingga penyerahan fisik surat ke pemohon."
                    actions={
                        <>
                            <BarcodeScannerDialog triggerClassName="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-blue-700 shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none border-0" />
                            <Button
                                asChild
                                variant="outline"
                                size="sm"
                                className="rounded-full border border-white/40 bg-blue-700/60 text-xs font-semibold text-white hover:bg-white hover:text-blue-700"
                            >
                                <Link
                                    href="/petugas/laporan"
                                    className="gap-1.5"
                                >
                                    <BarChart3 className="h-4 w-4" />
                                    <span>Laporan Pelayanan</span>
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                size="sm"
                                className="rounded-full border border-white/40 bg-blue-700/60 text-xs font-semibold text-white hover:bg-white hover:text-blue-700"
                            >
                                <Link
                                    href="/petugas/pembayaran"
                                    className="gap-1.5"
                                >
                                    <CreditCard className="h-4 w-4" />
                                    <span>Laporan Pembayaran</span>
                                </Link>
                            </Button>
                            <Button
                                asChild
                                size="sm"
                                className="rounded-full border border-white/30 bg-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-white hover:text-blue-700"
                            >
                                <Link
                                    href="/petugas/pengajuan"
                                    className="gap-1.5"
                                >
                                    <ListFilter className="h-4 w-4" />
                                    <span>Buka Semua Antrean</span>
                                </Link>
                            </Button>
                        </>
                    }
                />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {highlights.map((h) => {
                        const Icon = h.icon;
                        const count = statusCounts[h.key] ?? 0;
                        return (
                            <Link
                                key={h.key}
                                href={`/petugas/pengajuan?status=${h.key}`}
                                className={`rounded-2xl border-2 ${h.border} ${h.bg} p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] transition hover:-translate-y-0.5`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="font-mono text-xs font-bold tracking-wider text-gray-700 uppercase">
                                        {h.label}
                                    </span>
                                    <Icon
                                        className={`h-4 w-4 ${h.textColor}`}
                                    />
                                </div>
                                <p
                                    className={`mt-2 text-3xl font-extrabold ${h.textColor}`}
                                >
                                    {count}
                                </p>
                                <p className="mt-1 text-xs text-gray-600">
                                    {h.desc}
                                </p>
                            </Link>
                        );
                    })}
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-sm font-semibold text-gray-900">
                                    Beban Kerja Aktif
                                </h2>
                                <p className="mt-0.5 text-xs text-gray-500">
                                    Total seluruh pengajuan aktif yang
                                    memerlukan atensi loket pelayanan
                                </p>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-extrabold text-gray-900">
                                    {activeWorkload}
                                </span>
                                <span className="text-xs text-gray-500">
                                    berkas
                                </span>
                            </div>
                        </div>
                    </div>

                    <Link
                        href="/petugas/pembayaran"
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] transition hover:-translate-y-0.5 hover:border-blue-300"
                    >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <div className="flex items-center gap-2">
                                    <CreditCard className="h-4 w-4 text-blue-700" />
                                    <h2 className="text-sm font-semibold text-gray-900">
                                        Ringkasan Pembayaran Layanan
                                    </h2>
                                </div>
                                <p className="mt-0.5 text-xs text-gray-500">
                                    Bulan ini: {paymentSummary?.paid_count ?? 0}{' '}
                                    transaksi lunas •{' '}
                                    {paymentSummary?.pending_count ?? 0}{' '}
                                    menunggu pembayaran
                                </p>
                            </div>
                            <div className="text-left sm:text-right">
                                <span className="text-2xl font-extrabold text-blue-700">
                                    Rp{' '}
                                    {(
                                        paymentSummary?.paid_revenue ?? 0
                                    ).toLocaleString('id-ID')}
                                </span>
                            </div>
                        </div>
                    </Link>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                    <ApplicationTrendChart data={dailyTrend} />
                    <StatusDistributionChart statusCounts={statusCounts} />
                </div>

                <RecentApplicationsCard applications={recentApplications} />
            </div>
        </AppLayout>
    );
}
