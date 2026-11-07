import { Head, Link, router, usePage } from '@inertiajs/react';
import { Bell, Check, CheckCheck, FileText } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Pagination } from '@/components/common';
import { Button } from '@/components/ui/button';
import { unwrapData } from '@/lib/utils';
import type { LaravelPaginator, Notification } from '@/types/models';

type Props = {
    notifications: Notification[] | LaravelPaginator<Notification>;
};

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

export default function NotificationsIndex({ notifications }: Props) {
    const userRole = usePage().props.auth?.user?.role;
    const notifList = unwrapData(notifications);
    const paginationLinks =
        notifications && 'links' in notifications
            ? notifications.links
            : undefined;

    const handleMarkAsRead = (id: string) => {
        router.post(
            `/notifikasi/${id}/baca`,
            {},
            {
                preserveScroll: true,
            },
        );
    };

    const handleMarkAllAsRead = () => {
        router.post(
            '/notifikasi/baca-semua',
            {},
            {
                preserveScroll: true,
            },
        );
    };

    const unreadCount = notifList.filter((n) => !n.read_at).length;

    const berkasHref = (applicationId: number) =>
        userRole === 'masyarakat'
            ? `/pengajuan/${applicationId}`
            : `/petugas/pengajuan/${applicationId}`;

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Notifikasi', href: '/notifikasi' },
            ]}
        >
            <Head title="Notifikasi Pelayanan — SIPESAT" />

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
                                Pusat Pesan & Informasi
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-3">
                                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                                    Notifikasi Pelayanan
                                </h1>
                                {unreadCount > 0 && (
                                    <span className="rounded-full bg-red-600 px-3 py-0.5 font-mono text-xs font-bold tracking-wider text-white uppercase shadow-[2px_2px_0_0_#991b1b]">
                                        {unreadCount} Baru
                                    </span>
                                )}
                            </div>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-blue-100">
                                Pemberitahuan status berkas, verifikasi petugas,
                                dan instruksi pengambilan surat kepolisian Anda.
                            </p>
                        </div>

                        {unreadCount > 0 && (
                            <Button
                                onClick={handleMarkAllAsRead}
                                size="sm"
                                className="shrink-0 rounded-full bg-white px-6 py-2.5 text-xs font-bold text-blue-700 shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none"
                            >
                                <CheckCheck className="h-4 w-4 text-blue-700" />
                                <span>Tandai Semua Dibaca</span>
                            </Button>
                        )}
                    </div>
                </div>

                {/* Notifications List */}
                {notifList.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-blue-50 text-blue-700">
                            <Bell className="h-7 w-7" />
                        </div>
                        <h3 className="mt-4 text-base font-bold text-slate-900">
                            Tidak ada notifikasi
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                            Pemberitahuan baru seputar permohonan surat Anda
                            akan muncul di sini.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {notifList.map((notif) => (
                            <div
                                key={notif.id}
                                className={`rounded-2xl p-5 transition-all ${
                                    notif.read_at
                                        ? 'border border-slate-200 bg-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]'
                                        : 'border-2 border-blue-700 bg-blue-50/40 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]'
                                }`}
                            >
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-sm font-bold text-slate-900">
                                                {notif.title}
                                            </h2>
                                            {!notif.read_at && (
                                                <span className="h-2 w-2 rounded-full bg-blue-600" />
                                            )}
                                        </div>
                                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                            {notif.message}
                                        </p>
                                        <p className="mt-3 font-mono text-[11px] text-slate-400">
                                            {new Date(
                                                notif.created_at,
                                            ).toLocaleDateString('id-ID', {
                                                day: 'numeric',
                                                month: 'long',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}{' '}
                                            WIB
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-2">
                                        {notif.application_id && (
                                            <Button
                                                asChild
                                                size="sm"
                                                className="rounded-full bg-blue-600 px-4 text-xs font-semibold text-white shadow-[2px_3px_0_0_#1e3a8a] transition-all hover:bg-blue-700 hover:shadow-none"
                                            >
                                                <Link
                                                    href={berkasHref(
                                                        notif.application_id,
                                                    )}
                                                    className="gap-1.5"
                                                >
                                                    <FileText className="h-3.5 w-3.5" />
                                                    <span>Lihat Berkas</span>
                                                </Link>
                                            </Button>
                                        )}
                                        {!notif.read_at && (
                                            <Button
                                                onClick={() =>
                                                    handleMarkAsRead(notif.id)
                                                }
                                                size="sm"
                                                variant="outline"
                                                className="rounded-full border-slate-300 bg-white px-3 text-xs font-semibold text-blue-700 hover:bg-slate-50"
                                            >
                                                <Check className="h-3.5 w-3.5" />
                                                <span>Tandai Dibaca</span>
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}

                        <Pagination links={paginationLinks} />
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
