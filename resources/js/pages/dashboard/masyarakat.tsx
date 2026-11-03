import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Bell, FileText, PlusCircle } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    STATUS_LABELS,
    STATUS_COLORS,
    type Application,
    type ApplicationStatus,
} from '@/types/models';

type Props = {
    statusCounts: Record<string, number>;
    recentApplications: Application[];
    unreadNotifications: number;
};

export default function MasyarakatDashboard({
    statusCounts,
    recentApplications,
    unreadNotifications,
}: Props) {
    const { flash, auth } = usePage().props;
    const total = Object.values(statusCounts).reduce((a, b) => a + b, 0);

    return (
        <AppLayout breadcrumbs={[{ title: 'Dashboard', href: '/dashboard' }]}>
            <Head title="Dashboard Pemohon - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                {/* Header Welcome Bar */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                            Selamat Datang, {auth?.user?.name || 'Pemohon'}
                        </h1>
                        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                            Pantau proses dan status berkas permohonan surat
                            kepolisian Anda secara berkala.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button asChild variant="outline" size="sm">
                            <Link href="/notifikasi" className="gap-1.5">
                                <Bell className="h-4 w-4" />
                                <span>Notifikasi</span>
                                {unreadNotifications > 0 && (
                                    <Badge
                                        variant="destructive"
                                        className="h-4 px-1 text-[10px]"
                                    >
                                        {unreadNotifications}
                                    </Badge>
                                )}
                            </Link>
                        </Button>
                        <Button
                            asChild
                            size="sm"
                            className="bg-blue-700 text-white hover:bg-blue-800"
                        >
                            <Link href="/layanan" className="gap-1.5">
                                <PlusCircle className="h-4 w-4" />
                                <span>Buat Pengajuan</span>
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Flash Alert */}
                {flash?.message && (
                    <div
                        className={`rounded-lg border p-3.5 text-xs font-medium ${
                            flash.type === 'error'
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : 'border-green-200 bg-green-50 text-green-700'
                        }`}
                    >
                        {flash.message}
                    </div>
                )}

                {/* Metrics Grid */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                        <p className="text-xs font-medium tracking-wider text-gray-500 uppercase">
                            Total Pengajuan
                        </p>
                        <p className="mt-2 text-3xl font-extrabold text-gray-900">
                            {total}
                        </p>
                        <p className="mt-1 text-[11px] text-gray-500">
                            Semua permohonan yang pernah diajukan
                        </p>
                    </div>
                    <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-5 shadow-xs">
                        <p className="text-xs font-medium tracking-wider text-blue-700 uppercase">
                            Menunggu Verifikasi
                        </p>
                        <p className="mt-2 text-3xl font-extrabold text-blue-700">
                            {statusCounts.pending_verification ?? 0}
                        </p>
                        <p className="mt-1 text-[11px] text-blue-600/80">
                            Menunggu pemeriksaan berkas oleh petugas
                        </p>
                    </div>
                    <div className="rounded-xl border border-green-100 bg-green-50/40 p-5 shadow-xs">
                        <p className="text-xs font-medium tracking-wider text-green-700 uppercase">
                            Siap Diambil di Loket
                        </p>
                        <p className="mt-2 text-3xl font-extrabold text-green-700">
                            {statusCounts.ready_for_pickup ?? 0}
                        </p>
                        <p className="mt-1 text-[11px] text-green-600/80">
                            Surat selesai dicetak, silakan ambil fisik
                        </p>
                    </div>
                </div>

                {/* Recent Applications Card */}
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                        <div>
                            <h2 className="text-sm font-semibold text-gray-900">
                                Pengajuan Terbaru
                            </h2>
                            <p className="text-xs text-gray-500">
                                5 permohonan terkini Anda
                            </p>
                        </div>
                        <Button asChild variant="ghost" size="sm">
                            <Link
                                href="/pengajuan"
                                className="gap-1 text-xs text-blue-700 hover:text-blue-800"
                            >
                                <span>Lihat Semua</span>
                                <ArrowRight className="h-3 w-3" />
                            </Link>
                        </Button>
                    </div>

                    {recentApplications.length === 0 ? (
                        <div className="py-12 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                                <FileText className="h-6 w-6" />
                            </div>
                            <h3 className="mt-3 text-sm font-semibold text-gray-900">
                                Belum ada riwayat permohonan
                            </h3>
                            <p className="mt-1 text-xs text-gray-500">
                                Mulai ajukan permohonan surat kepolisian secara
                                online sekarang.
                            </p>
                            <Button
                                asChild
                                className="mt-4 bg-blue-700 text-white hover:bg-blue-800"
                                size="sm"
                            >
                                <Link href="/layanan">
                                    Buat Pengajuan Pertama
                                </Link>
                            </Button>
                        </div>
                    ) : (
                        <div className="mt-4 divide-y divide-gray-100">
                            {recentApplications.map((app) => (
                                <Link
                                    key={app.id}
                                    href={`/pengajuan/${app.id}`}
                                    className="flex flex-col justify-between gap-3 py-3.5 transition hover:bg-gray-50/70 sm:flex-row sm:items-center sm:px-2"
                                >
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono text-xs font-semibold text-gray-900">
                                                {app.registration_number}
                                            </span>
                                            <span className="text-gray-300">
                                                •
                                            </span>
                                            <span className="truncate text-xs font-medium text-gray-700">
                                                {app.service?.name}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-[11px] text-gray-500">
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
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
