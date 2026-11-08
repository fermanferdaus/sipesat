import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    BarChart3,
    CheckCircle2,
    Clock,
    FileCheck,
    ListFilter,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { BarcodeScannerDialog } from '@/features/staff';

type Props = {
    statusCounts: Record<string, number>;
};

export default function StaffDashboard({ statusCounts }: Props) {
    const total = Object.values(statusCounts).reduce((a, b) => a + b, 0);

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
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                            Dashboard Petugas Pelayanan
                        </h1>
                        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                            Kelola alur pemeriksaan, verifikasi syarat, hingga
                            penyerahan fisik surat ke pemohon.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <BarcodeScannerDialog />
                        <Button asChild variant="outline" size="sm">
                            <Link href="/petugas/laporan" className="gap-1.5">
                                <BarChart3 className="h-4 w-4" />
                                <span>Laporan Pelayanan</span>
                            </Link>
                        </Button>
                        <Button asChild size="sm">
                            <Link href="/petugas/pengajuan" className="gap-1.5">
                                <ListFilter className="h-4 w-4" />
                                <span>Buka Semua Antrean</span>
                            </Link>
                        </Button>
                    </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {highlights.map((h) => {
                        const Icon = h.icon;
                        const count = statusCounts[h.key] ?? 0;
                        return (
                            <Link
                                key={h.key}
                                href={`/petugas/pengajuan?status=${h.key}`}
                                className={`rounded-xl border ${h.border} ${h.bg} p-5 shadow-xs transition hover:shadow-sm`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-gray-700">
                                        {h.label}
                                    </span>
                                    <Icon
                                        className={`h-4 w-4 ${h.textColor}`}
                                    />
                                </div>
                                <p
                                    className={`mt-3 text-3xl font-extrabold ${h.textColor}`}
                                >
                                    {count}
                                </p>
                                <p className="mt-1 text-[11px] text-gray-500">
                                    {h.desc}
                                </p>
                            </Link>
                        );
                    })}
                </div>
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-sm font-semibold text-gray-900">
                                Beban Kerja Aktif
                            </h2>
                            <p className="mt-0.5 text-xs text-gray-500">
                                Total seluruh pengajuan aktif yang memerlukan
                                atensi loket pelayanan
                            </p>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-extrabold text-gray-900">
                                {total}
                            </span>
                            <span className="text-xs text-gray-500">
                                berkas
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
