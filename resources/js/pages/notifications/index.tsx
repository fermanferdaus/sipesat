import { Head, Link, router } from '@inertiajs/react';
import { Bell, Check, CheckCheck, FileText } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import type { Notification } from '@/types/models';

type Props = {
    notifications: Notification[];
};

export default function NotificationsIndex({ notifications }: Props) {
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

    const unreadCount = notifications.filter((n) => !n.read_at).length;

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Notifikasi', href: '/notifikasi' },
            ]}
        >
            <Head title="Notifikasi Pelayanan — SIPESAT" />

            <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="font-mono text-xs font-bold tracking-[0.2em] text-blue-700 uppercase">
                            Pusat Pesan
                        </p>
                        <div className="mt-1 flex items-center gap-3">
                            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                Notifikasi Pelayanan
                            </h1>
                            {unreadCount > 0 && (
                                <span className="font-mono text-xs font-bold tracking-wider text-red-600 uppercase">
                                    [{unreadCount} Baru]
                                </span>
                            )}
                        </div>
                        <p className="mt-1 text-sm text-slate-600">
                            Pemberitahuan perubahan status berkas dan instruksi
                            operasional loket resmi.
                        </p>
                    </div>

                    {unreadCount > 0 && (
                        <Button
                            onClick={handleMarkAllAsRead}
                            variant="outline"
                            size="sm"
                            className="rounded-full border border-slate-300 bg-white px-5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            <CheckCheck className="h-4 w-4 text-blue-700" />
                            <span>Tandai Semua Dibaca</span>
                        </Button>
                    )}
                </div>

                {/* Notifications List */}
                {notifications.length === 0 ? (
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
                        {notifications.map((notif) => (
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
                                                    href={`/pengajuan/${notif.application_id}`}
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
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
