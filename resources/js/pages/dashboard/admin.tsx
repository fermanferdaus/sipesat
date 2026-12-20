import { Head, Link } from '@inertiajs/react';
import {
    BarChart3,
    CheckCircle2,
    ClipboardList,
    Clock,
    CreditCard,
    FileText,
    Layers,
    PackageCheck,
    Settings,
    Users,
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
    stats: {
        total: number;
        by_status: Record<string, number>;
        by_service: Record<string, number>;
        awaiting_payment?: number;
        pending: number;
        needs_correction: number;
        processing: number;
        ready_for_pickup: number;
        picked_up: number;
        rejected: number;
        paid_revenue?: number;
        paid_transactions?: number;
    };
    dailyTrend?: DailyTrendPoint[];
    recentApplications?: RecentApplicationSummary[];
};

export default function AdminDashboard({
    stats,
    dailyTrend = [],
    recentApplications = [],
}: Props) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Dashboard', href: '/admin/dashboard' },
            ]}
        >
            <Head title="Dashboard Administrator - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <PageHeader
                    eyebrow="Panel Kontrol Administrator"
                    title="Dashboard Administrator"
                    description="Ringkasan performa sistem, beban operasional, dan metrik pelayanan terpadu."
                    actions={
                        <BarcodeScannerDialog triggerClassName="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-blue-700 shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none border-0" />
                    }
                />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border-2 border-blue-600 bg-blue-50/70 p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold tracking-wider text-blue-900 uppercase">
                                Total Permohonan
                            </span>
                            <FileText className="h-4 w-4 text-blue-700" />
                        </div>
                        <p className="mt-2 text-3xl font-extrabold text-blue-700">
                            {stats.total}
                        </p>
                        <p className="mt-1 text-xs text-blue-950/70">
                            Permohonan masuk bulan ini
                        </p>
                    </div>

                    <div className="rounded-2xl border-2 border-blue-700 bg-blue-700 p-6 text-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold tracking-wider text-blue-200 uppercase">
                                Menunggu Verifikasi
                            </span>
                            <Clock className="h-4 w-4 text-blue-200" />
                        </div>
                        <p className="mt-2 text-3xl font-extrabold text-white">
                            {stats.pending}
                        </p>
                        <p className="mt-1 text-xs text-blue-100">
                            Dalam antrean loket
                        </p>
                    </div>

                    <Link
                        href="/petugas/pengambilan"
                        className="rounded-2xl border-2 border-emerald-600 bg-emerald-50/70 p-6 shadow-[8px_8px_0_0_rgba(5,150,105,0.15)] transition hover:-translate-y-0.5 hover:border-emerald-700"
                    >
                        <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold tracking-wider text-emerald-800 uppercase">
                                Siap Diambil
                            </span>
                            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                        </div>
                        <p className="mt-2 text-3xl font-extrabold text-emerald-900">
                            {stats.ready_for_pickup}
                        </p>
                        <p className="mt-1 text-xs text-emerald-700">
                            Klik untuk lihat dokumen ready di loket
                        </p>
                    </Link>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold tracking-wider text-slate-500 uppercase">
                                Selesai Diambil
                            </span>
                            <CheckCircle2 className="h-4 w-4 text-slate-400" />
                        </div>
                        <p className="mt-2 text-3xl font-extrabold text-slate-800">
                            {stats.picked_up}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Surat diserahkan bulan ini
                        </p>
                    </div>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                    <ApplicationTrendChart data={dailyTrend} />
                    <StatusDistributionChart statusCounts={stats.by_status} />
                </div>

                <RecentApplicationsCard applications={recentApplications} />

                {Object.keys(stats.by_service).length > 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        <div className="border-b border-gray-100 pb-3">
                            <h2 className="text-sm font-semibold text-gray-900">
                                Distribusi Berdasarkan Jenis Layanan
                            </h2>
                            <p className="text-xs text-gray-500">
                                Jumlah permohonan yang diajukan untuk
                                masing-masing surat
                            </p>
                        </div>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            {Object.entries(stats.by_service).map(
                                ([name, count]) => (
                                    <div
                                        key={name}
                                        className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50/50 p-3.5"
                                    >
                                        <span className="text-xs font-medium text-gray-700">
                                            {name}
                                        </span>
                                        <span className="font-mono text-sm font-bold text-gray-900">
                                            {count} berkas
                                        </span>
                                    </div>
                                ),
                            )}
                        </div>
                    </div>
                )}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                    <h2 className="text-sm font-semibold text-gray-900">
                        Menu Pintasan Administrator
                    </h2>
                    <p className="mt-0.5 text-xs text-gray-500">
                        Akses cepat ke modul pengaturan, laporan, dan master
                        data
                    </p>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                        <Button
                            asChild
                            variant="outline"
                            className="h-auto flex-col items-start gap-1 rounded-xl p-3.5 text-left hover:border-blue-300"
                        >
                            <Link href="/petugas/pengajuan">
                                <ClipboardList className="h-4 w-4 text-blue-700" />
                                <span className="text-xs font-semibold text-gray-900">
                                    Antrean Pengajuan
                                </span>
                                <span className="text-[11px] text-gray-500">
                                    Verifikasi & proses surat
                                </span>
                            </Link>
                        </Button>

                        <Button
                            asChild
                            variant="outline"
                            className="h-auto flex-col items-start gap-1 rounded-xl p-3.5 text-left hover:border-blue-300"
                        >
                            <Link href="/petugas/pengambilan">
                                <PackageCheck className="h-4 w-4 text-blue-700" />
                                <span className="text-xs font-semibold text-gray-900">
                                    Pengambilan Dokumen
                                </span>
                                <span className="text-[11px] text-gray-500">
                                    {stats.ready_for_pickup} dokumen ready di
                                    loket
                                </span>
                            </Link>
                        </Button>

                        <Button
                            asChild
                            variant="outline"
                            className="h-auto flex-col items-start gap-1 rounded-xl p-3.5 text-left hover:border-blue-300"
                        >
                            <Link href="/admin/pengguna">
                                <Users className="h-4 w-4 text-blue-700" />
                                <span className="text-xs font-semibold text-gray-900">
                                    Kelola Pengguna
                                </span>
                                <span className="text-[11px] text-gray-500">
                                    Hak akses & status akun
                                </span>
                            </Link>
                        </Button>

                        <Button
                            asChild
                            variant="outline"
                            className="h-auto flex-col items-start gap-1 rounded-xl p-3.5 text-left hover:border-blue-300"
                        >
                            <Link href="/admin/layanan">
                                <Layers className="h-4 w-4 text-blue-700" />
                                <span className="text-xs font-semibold text-gray-900">
                                    Kelola Layanan
                                </span>
                                <span className="text-[11px] text-gray-500">
                                    Katalog & syarat berkas
                                </span>
                            </Link>
                        </Button>

                        <Button
                            asChild
                            variant="outline"
                            className="h-auto flex-col items-start gap-1 rounded-xl p-3.5 text-left hover:border-blue-300"
                        >
                            <Link href="/admin/laporan">
                                <BarChart3 className="h-4 w-4 text-blue-700" />
                                <span className="text-xs font-semibold text-gray-900">
                                    Laporan Statistik
                                </span>
                                <span className="text-[11px] text-gray-500">
                                    Agregat & durasi
                                </span>
                            </Link>
                        </Button>

                        <Button
                            asChild
                            variant="outline"
                            className="h-auto flex-col items-start gap-1 rounded-xl p-3.5 text-left hover:border-blue-300"
                        >
                            <Link href="/admin/pembayaran">
                                <CreditCard className="h-4 w-4 text-blue-700" />
                                <span className="text-xs font-semibold text-gray-900">
                                    Laporan Pembayaran
                                </span>
                                <span className="text-[11px] text-gray-500">
                                    Bulan ini: Rp{' '}
                                    {(stats.paid_revenue ?? 0).toLocaleString(
                                        'id-ID',
                                    )}{' '}
                                    ({stats.paid_transactions ?? 0} lunas)
                                </span>
                            </Link>
                        </Button>

                        <Button
                            asChild
                            variant="outline"
                            className="h-auto flex-col items-start gap-1 rounded-xl p-3.5 text-left hover:border-blue-300"
                        >
                            <Link href="/admin/pengaturan">
                                <Settings className="h-4 w-4 text-blue-700" />
                                <span className="text-xs font-semibold text-gray-900">
                                    Pengaturan
                                </span>
                                <span className="text-[11px] text-gray-500">
                                    Profil & kontak polres
                                </span>
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
