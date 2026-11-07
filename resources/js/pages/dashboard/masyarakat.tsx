import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowRight,
    Bell,
    FileText,
    PlusCircle,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import {
    STATUS_COLORS,
    STATUS_LABELS,
    type Application,
    type ApplicationStatus,
} from '@/types/models';

type Props = {
    statusCounts: Record<string, number>;
    recentApplications: Application[];
    unreadNotifications: number;
};

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

export default function MasyarakatDashboard({
    statusCounts,
    recentApplications,
    unreadNotifications,
}: Props) {
    const { flash, auth } = usePage().props;
    const total = Object.values(statusCounts).reduce((a, b) => a + b, 0);

    return (
        <AppLayout breadcrumbs={[{ title: 'Dashboard', href: '/dashboard' }]}>
            <Head title="Dashboard Pemohon — SIPESAT" />

            <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
                {/* Hero Blue Banner */}
                <div className="relative overflow-hidden rounded-2xl bg-blue-600 p-6 text-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                    <div
                        aria-hidden
                        className="absolute inset-0"
                        style={{ backgroundImage: gridPattern }}
                    />
                    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="font-mono text-xs font-bold tracking-[0.2em] text-blue-200 uppercase">
                                Portal Pemohon Surat
                            </p>
                            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                                Selamat Datang, {auth?.user?.name || 'Pemohon'}
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-blue-100">
                                Pantau proses verifikasi berkas, riwayat status,
                                dan instruksi pengambilan surat kepolisian Anda.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <Button
                                asChild
                                variant="outline"
                                size="sm"
                                className="rounded-full border border-white/40 bg-blue-700/60 text-xs font-semibold text-white hover:bg-white hover:text-blue-700"
                            >
                                <Link href="/notifikasi" className="gap-2">
                                    <Bell className="h-4 w-4" />
                                    <span>Notifikasi</span>
                                    {unreadNotifications > 0 && (
                                        <span className="font-mono text-[10px] font-bold text-blue-200">
                                            ({unreadNotifications})
                                        </span>
                                    )}
                                </Link>
                            </Button>
                            <Button
                                asChild
                                size="sm"
                                className="rounded-full bg-white px-6 py-2.5 text-xs font-bold text-blue-700 shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none"
                            >
                                <Link href="/pengajuan/buat" className="gap-2">
                                    <PlusCircle className="h-4 w-4 text-blue-700" />
                                    <span>Buat Pengajuan</span>
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Flash Alert */}
                {flash?.message && (
                    <div
                        className={`rounded-2xl border p-4 text-xs font-semibold ${
                            flash.type === 'error'
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : 'border-blue-200 bg-blue-50 text-blue-700'
                        }`}
                    >
                        {flash.message}
                    </div>
                )}

                {/* Profile Incomplete Banner */}
                {!auth?.user?.has_complete_profile && (
                    <div className="rounded-2xl border-2 border-amber-600 bg-amber-50/80 p-6 shadow-[8px_8px_0_0_rgba(217,119,6,0.12)]">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-3.5">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                                    <AlertCircle className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="font-mono text-xs font-bold tracking-wider text-amber-900 uppercase">
                                        Langkah Wajib Pemohon
                                    </p>
                                    <h2 className="mt-0.5 text-base font-extrabold text-slate-900 sm:text-lg">
                                        Lengkapi Data Identitas & NIK Anda
                                    </h2>
                                    <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-700 sm:text-sm">
                                        Sebelum dapat mengajukan permohonan
                                        surat kepolisian (SKCK, Izin Keramaian,
                                        dll), Anda wajib melengkapi data profil
                                        dan NIK 16 digit sesuai KTP terlebih
                                        dahulu.
                                    </p>
                                </div>
                            </div>
                            <Button
                                asChild
                                className="shrink-0 rounded-full bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                            >
                                <Link href="/profil" className="gap-2">
                                    <span>Lengkapi Profil Sekarang</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                )}

                {/* Metrics Grid */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border-2 border-blue-600 bg-blue-50/70 p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        <p className="font-mono text-xs font-bold tracking-wider text-blue-900 uppercase">
                            Total Pengajuan
                        </p>
                        <p className="mt-2 text-3xl font-extrabold text-blue-700">
                            {total}
                        </p>
                        <p className="mt-1 text-xs text-blue-950/70">
                            Semua permohonan surat yang diajukan
                        </p>
                    </div>
                    <div className="rounded-2xl border-2 border-blue-700 bg-blue-700 p-6 text-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        <p className="font-mono text-xs font-bold tracking-wider text-blue-200 uppercase">
                            Menunggu Verifikasi
                        </p>
                        <p className="mt-2 text-3xl font-extrabold text-white">
                            {statusCounts.pending_verification ?? 0}
                        </p>
                        <p className="mt-1 text-xs text-blue-100">
                            Dalam pemeriksaan berkas oleh petugas loket
                        </p>
                    </div>
                    <div className="rounded-2xl border-2 border-emerald-600 bg-emerald-50/70 p-6 shadow-[8px_8px_0_0_rgba(5,150,105,0.15)]">
                        <p className="font-mono text-xs font-bold tracking-wider text-emerald-800 uppercase">
                            Siap Diambil di Loket
                        </p>
                        <p className="mt-2 text-3xl font-extrabold text-emerald-900">
                            {statusCounts.ready_for_pickup ?? 0}
                        </p>
                        <p className="mt-1 text-xs text-emerald-700">
                            Surat selesai diproses loket fisik
                        </p>
                    </div>
                </div>

                {/* Recent Applications Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-7">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">
                                Pengajuan Terbaru
                            </h2>
                            <p className="text-xs text-slate-500">
                                5 permohonan surat terkini Anda
                            </p>
                        </div>
                        <Button asChild variant="ghost" size="sm">
                            <Link
                                href="/pengajuan"
                                className="gap-1 font-mono text-xs font-bold text-blue-700 hover:text-blue-800"
                            >
                                <span>Lihat Semua</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </Button>
                    </div>

                    {recentApplications.length === 0 ? (
                        <div className="py-12 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-blue-50 text-blue-700">
                                <FileText className="h-7 w-7" />
                            </div>
                            <h3 className="mt-4 text-sm font-bold text-slate-900">
                                Belum ada riwayat permohonan
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Mulai ajukan permohonan surat kepolisian secara
                                online sekarang.
                            </p>
                            <Button
                                asChild
                                className="mt-5 rounded-full bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                                size="sm"
                            >
                                <Link href="/pengajuan/buat">
                                    Buat Pengajuan Pertama
                                </Link>
                            </Button>
                        </div>
                    ) : (
                        <div className="mt-4 divide-y divide-slate-100">
                            {recentApplications.map((app) => (
                                <Link
                                    key={app.id}
                                    href={`/pengajuan/${app.id}`}
                                    className="flex flex-col justify-between gap-3 py-4 transition hover:bg-blue-50/40 sm:flex-row sm:items-center sm:rounded-xl sm:px-3"
                                >
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono text-xs font-bold text-slate-900">
                                                {app.registration_number}
                                            </span>
                                            <span className="text-slate-300">
                                                •
                                            </span>
                                            <span className="truncate text-xs font-semibold text-slate-700">
                                                {app.service?.name}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs text-slate-500">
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
                                        <span
                                            className={`rounded-full border border-current/30 px-3 py-1 font-mono text-[11px] font-bold tracking-wider uppercase ${
                                                STATUS_COLORS[
                                                    app.status as ApplicationStatus
                                                ] ?? 'bg-gray-100 text-gray-700'
                                            }`}
                                        >
                                            {STATUS_LABELS[
                                                app.status as ApplicationStatus
                                            ] ?? app.status}
                                        </span>
                                        <ArrowRight className="hidden h-4 w-4 text-slate-400 sm:block" />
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
