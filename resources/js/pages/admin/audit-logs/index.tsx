import { Head, router } from '@inertiajs/react';
import { Filter, RotateCcw, ScrollText, Search } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Pagination } from '@/components/common';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { unwrapData } from '@/lib/utils';
import type { AuditLog, LaravelPaginator } from '@/types/models';

type Props = {
    logs: AuditLog[] | LaravelPaginator<AuditLog>;
    filters: {
        action?: string;
        dateFrom?: string;
        dateTo?: string;
    };
};

export default function AdminAuditLogsIndex({ logs, filters }: Props) {
    const [action, setAction] = useState(filters.action ?? '');
    const [dateFrom, setDateFrom] = useState(filters.dateFrom ?? '');
    const [dateTo, setDateTo] = useState(filters.dateTo ?? '');

    const logList = unwrapData(logs);
    const paginationLinks = logs && 'links' in logs ? logs.links : undefined;

    const handleFilter = () => {
        router.get(
            '/admin/audit-log',
            {
                action: action || undefined,
                dateFrom: dateFrom || undefined,
                dateTo: dateTo || undefined,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleReset = () => {
        setAction('');
        setDateFrom('');
        setDateTo('');
        router.get('/admin/audit-log');
    };

    const actionColors: Record<string, string> = {
        create: 'border-green-200 bg-green-50 text-green-700',
        update: 'border-blue-200 bg-blue-50 text-blue-700',
        delete: 'border-red-200 bg-red-50 text-red-700',
        login: 'border-cyan-200 bg-cyan-50 text-cyan-700',
        logout: 'border-gray-200 bg-gray-50 text-gray-700',
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Audit Log', href: '/admin/audit-log' },
            ]}
        >
            <Head title="Audit Log Aktivitas - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-1">
                    <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                        Audit Log Rekam Jejak Sistem
                    </h1>
                    <p className="text-xs text-gray-500 sm:text-sm">
                        Catatan audit seluruh aktivitas pergantian status,
                        login, dan aksi administratif demi integritas data.
                    </p>
                </div>

                {/* Filters */}
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs">
                    <div className="grid gap-3 sm:grid-cols-3">
                        <div className="relative">
                            <Search className="absolute top-2.5 left-3 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Cari tipe aksi (create, update, dll)..."
                                value={action}
                                onChange={(e) => setAction(e.target.value)}
                                className="pl-9 text-xs sm:text-sm"
                            />
                        </div>
                        <div>
                            <Input
                                type="date"
                                placeholder="Dari tanggal"
                                value={dateFrom}
                                onChange={(e) => setDateFrom(e.target.value)}
                                className="text-xs sm:text-sm"
                            />
                        </div>
                        <div>
                            <Input
                                type="date"
                                placeholder="Sampai tanggal"
                                value={dateTo}
                                onChange={(e) => setDateTo(e.target.value)}
                                className="text-xs sm:text-sm"
                            />
                        </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                        <Button
                            onClick={handleFilter}
                            size="sm"
                            className="gap-1.5 bg-blue-700 text-white hover:bg-blue-800"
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

                {/* Audit Logs List */}
                {logList.length === 0 ? (
                    <div className="rounded-xl border border-gray-200 bg-white py-16 text-center shadow-xs">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                            <ScrollText className="h-6 w-6" />
                        </div>
                        <h3 className="mt-3 text-sm font-semibold text-gray-900">
                            Tidak ada audit log ditemukan
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                            Coba ubah tanggal pencarian atau reset filter.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {logList.map((log) => (
                            <div
                                key={log.id}
                                className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs transition hover:border-blue-200"
                            >
                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge
                                                variant="outline"
                                                className={`font-mono text-xs uppercase ${
                                                    actionColors[log.action] ??
                                                    'border-gray-200 bg-gray-50 text-gray-700'
                                                }`}
                                            >
                                                {log.action}
                                            </Badge>
                                            <span className="text-xs font-semibold text-gray-900">
                                                {log.entity_type}
                                            </span>
                                            {log.entity_id && (
                                                <span className="font-mono text-xs text-gray-400">
                                                    #{log.entity_id}
                                                </span>
                                            )}
                                        </div>

                                        {log.metadata && (
                                            <pre className="mt-2.5 overflow-x-auto rounded-md border border-gray-100 bg-gray-50 p-2.5 font-mono text-[11px] text-gray-700">
                                                {JSON.stringify(
                                                    log.metadata,
                                                    null,
                                                    2,
                                                )}
                                            </pre>
                                        )}

                                        <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-gray-400">
                                            {log.actor_user_id && (
                                                <span>
                                                    Aktor User ID:{' '}
                                                    {log.actor_user_id}
                                                </span>
                                            )}
                                            {log.ip_address && (
                                                <span>
                                                    IP: {log.ip_address}
                                                </span>
                                            )}
                                            <span>
                                                {new Date(
                                                    log.created_at,
                                                ).toLocaleDateString('id-ID', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                    second: '2-digit',
                                                })}
                                            </span>
                                        </div>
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
