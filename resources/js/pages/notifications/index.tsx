import { Head, Link, router } from '@inertiajs/react';
import { Bell, Check, CheckCheck, FileText } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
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
            <Head title="Notifikasi - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                                Notifikasi Pelayanan
                            </h1>
                            {unreadCount > 0 && (
                                <Badge className="bg-blue-600 text-white">
                                    {unreadCount} Baru
                                </Badge>
                            )}
                        </div>
                        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                            Pemberitahuan perubahan status berkas dan instruksi
                            operasional loket.
                        </p>
                    </div>

                    {unreadCount > 0 && (
                        <Button
                            onClick={handleMarkAllAsRead}
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                        >
                            <CheckCheck className="h-4 w-4" />
                            <span>Tandai Semua Dibaca</span>
                        </Button>
                    )}
                </div>

                {/* Notifications List */}
                {notifications.length === 0 ? (
                    <div className="rounded-xl border border-gray-200 bg-white py-16 text-center shadow-xs">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                            <Bell className="h-6 w-6" />
                        </div>
                        <h3 className="mt-3 text-sm font-semibold text-gray-900">
                            Tidak ada notifikasi
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                            Pemberitahuan baru seputar permohonan Anda akan
                            muncul di sini.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {notifications.map((notif) => (
                            <div
                                key={notif.id}
                                className={`rounded-xl border p-5 shadow-xs transition ${
                                    notif.read_at
                                        ? 'border-gray-200 bg-white'
                                        : 'border-blue-200 bg-blue-50/50'
                                }`}
                            >
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <h2
                                                className={`text-sm font-semibold ${
                                                    notif.read_at
                                                        ? 'text-gray-800'
                                                        : 'font-bold text-blue-950'
                                                }`}
                                            >
                                                {notif.title}
                                            </h2>
                                            {!notif.read_at && (
                                                <span className="h-2 w-2 rounded-full bg-blue-600" />
                                            )}
                                        </div>
                                        <p
                                            className={`mt-1.5 text-xs leading-relaxed ${
                                                notif.read_at
                                                    ? 'text-gray-600'
                                                    : 'text-blue-900'
                                            }`}
                                        >
                                            {notif.message}
                                        </p>
                                        <p className="mt-2.5 text-[11px] text-gray-400">
                                            {new Date(
                                                notif.created_at,
                                            ).toLocaleDateString('id-ID', {
                                                day: 'numeric',
                                                month: 'long',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-2">
                                        {notif.application_id && (
                                            <Button
                                                asChild
                                                size="sm"
                                                variant="outline"
                                                className="h-8 gap-1 text-xs"
                                            >
                                                <Link
                                                    href={`/pengajuan/${notif.application_id}`}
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
                                                variant="ghost"
                                                className="h-8 gap-1 text-xs text-blue-700 hover:text-blue-800"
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
