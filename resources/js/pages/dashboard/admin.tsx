import { Head, Link } from '@inertiajs/react';
import {
    BarChart3,
    CheckCircle2,
    Clock,
    FileText,
    Layers,
    ScrollText,
    Settings,
    Users,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';

type Props = {
    stats: {
        total: number;
        by_status: Record<string, number>;
        by_service: Record<string, number>;
        pending: number;
        needs_correction: number;
        processing: number;
        ready_for_pickup: number;
        picked_up: number;
        rejected: number;
    };
};

export default function AdminDashboard({ stats }: Props) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Dashboard', href: '/admin/dashboard' },
            ]}
        >
            <Head title="Dashboard Administrator - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                            Dashboard Administrator
                        </h1>
                        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                            Ringkasan performa sistem, beban operasional, dan
                            metrik pelayanan terpadu.
                        </p>
                    </div>
                </div>

                {/* Primary Metrics Grid */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold tracking-wider text-gray-500 uppercase">
                                Total Permohonan
                            </span>
                            <FileText className="h-4 w-4 text-gray-400" />
                        </div>
                        <p className="mt-2 text-3xl font-extrabold text-gray-900">
                            {stats.total}
                        </p>
                        <p className="mt-1 text-[11px] text-gray-500">
                            Seluruh berkas sejak awal sistem
                        </p>
                    </div>

                    <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
                                Menunggu Verifikasi
                            </span>
                            <Clock className="h-4 w-4 text-blue-700" />
                        </div>
                        <p className="mt-2 text-3xl font-extrabold text-blue-700">
                            {stats.pending}
                        </p>
                        <p className="mt-1 text-[11px] text-blue-600/80">
                            Dalam antrean loket
                        </p>
                    </div>

                    <div className="rounded-xl border border-green-100 bg-green-50/40 p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold tracking-wider text-green-700 uppercase">
                                Siap Diambil
                            </span>
                            <CheckCircle2 className="h-4 w-4 text-green-700" />
                        </div>
                        <p className="mt-2 text-3xl font-extrabold text-green-700">
                            {stats.ready_for_pickup}
                        </p>
                        <p className="mt-1 text-[11px] text-green-600/80">
                            Menunggu kehadiran fisik pemohon
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold tracking-wider text-gray-500 uppercase">
                                Selesai Diambil
                            </span>
                            <CheckCircle2 className="h-4 w-4 text-gray-400" />
                        </div>
                        <p className="mt-2 text-3xl font-extrabold text-gray-700">
                            {stats.picked_up}
                        </p>
                        <p className="mt-1 text-[11px] text-gray-500">
                            Surat fisik telah diserahkan
                        </p>
                    </div>
                </div>

                {/* Per-Service Breakdown */}
                {Object.keys(stats.by_service).length > 0 && (
                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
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

                {/* Quick Management Links */}
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                    <h2 className="text-sm font-semibold text-gray-900">
                        Menu Pintasan Administrator
                    </h2>
                    <p className="mt-0.5 text-xs text-gray-500">
                        Akses cepat ke modul pengaturan, audit log, dan master
                        data
                    </p>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                        <Button
                            asChild
                            variant="outline"
                            className="h-auto flex-col items-start gap-1 p-3.5 text-left hover:border-blue-300"
                        >
                            <Link href="/admin/pengguna">
                                <Users className="h-4 w-4 text-blue-700" />
                                <span className="text-xs font-semibold text-gray-900">
                                    Kelola Pengguna
                                </span>
                                <span className="text-[11px] text-gray-500">
                                    RBAC & status aktif
                                </span>
                            </Link>
                        </Button>

                        <Button
                            asChild
                            variant="outline"
                            className="h-auto flex-col items-start gap-1 p-3.5 text-left hover:border-blue-300"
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
                            className="h-auto flex-col items-start gap-1 p-3.5 text-left hover:border-blue-300"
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
                            className="h-auto flex-col items-start gap-1 p-3.5 text-left hover:border-blue-300"
                        >
                            <Link href="/admin/audit-log">
                                <ScrollText className="h-4 w-4 text-blue-700" />
                                <span className="text-xs font-semibold text-gray-900">
                                    Audit Log
                                </span>
                                <span className="text-[11px] text-gray-500">
                                    Rekam jejak aktivitas
                                </span>
                            </Link>
                        </Button>

                        <Button
                            asChild
                            variant="outline"
                            className="h-auto flex-col items-start gap-1 p-3.5 text-left hover:border-blue-300"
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
