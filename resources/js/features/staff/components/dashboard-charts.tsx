import { Link } from '@inertiajs/react';
import { ArrowRight, BarChart3, Clock, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
    STATUS_COLORS,
    STATUS_LABELS,
    type ApplicationStatus,
} from '@/types/models';

export type DailyTrendPoint = {
    date: string;
    label: string;
    count: number;
};

export type RecentApplicationSummary = {
    id: number;
    registration_number: string;
    status: ApplicationStatus;
    created_at?: string | null;
    applicant_name: string;
    service_name: string;
};

const STATUS_BAR_COLORS: Record<string, string> = {
    awaiting_payment: 'bg-orange-500',
    pending_verification: 'bg-blue-600',
    needs_correction: 'bg-amber-500',
    verified: 'bg-cyan-500',
    processing: 'bg-indigo-600',
    ready_for_pickup: 'bg-emerald-500',
    picked_up: 'bg-teal-600',
    rejected: 'bg-red-500',
};

const STATUS_ORDER: ApplicationStatus[] = [
    'awaiting_payment',
    'pending_verification',
    'needs_correction',
    'verified',
    'processing',
    'ready_for_pickup',
    'picked_up',
    'rejected',
];

export function ApplicationTrendChart({ data }: { data: DailyTrendPoint[] }) {
    const maxCount = Math.max(...data.map((d) => d.count), 1);
    const totalWeek = data.reduce((sum, d) => sum + d.count, 0);

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div>
                    <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-blue-700" />
                        <h2 className="text-sm font-semibold text-gray-900">
                            Tren Permohonan (7 Hari Terakhir)
                        </h2>
                    </div>
                    <p className="text-xs text-gray-500">
                        Volume permohonan masuk harian
                    </p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 font-mono text-xs font-bold text-blue-700">
                    {totalWeek} berkas
                </span>
            </div>

            <div className="mt-6 flex h-44 items-end gap-2 sm:gap-3">
                {data.map((point) => {
                    const heightPct =
                        point.count > 0
                            ? Math.max(
                                  Math.round((point.count / maxCount) * 100),
                                  10,
                              )
                            : 4;

                    return (
                        <div
                            key={point.date}
                            className="group flex flex-1 flex-col items-center justify-end gap-2"
                        >
                            <span className="font-mono text-[11px] font-bold text-slate-700">
                                {point.count}
                            </span>
                            <div className="flex h-32 w-full items-end justify-center rounded-lg bg-slate-50 px-1 py-1">
                                <div
                                    className={`w-full max-w-10 rounded-md transition-all ${
                                        point.count > 0
                                            ? 'bg-blue-600 group-hover:bg-blue-700'
                                            : 'bg-slate-200'
                                    }`}
                                    style={{ height: `${heightPct}%` }}
                                    title={`${point.label}: ${point.count} permohonan`}
                                />
                            </div>
                            <span className="text-[11px] font-medium text-slate-500">
                                {point.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export function StatusDistributionChart({
    statusCounts,
}: {
    statusCounts: Record<string, number>;
}) {
    const total = Object.values(statusCounts).reduce((a, b) => a + b, 0);

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div>
                    <div className="flex items-center gap-2">
                        <BarChart3 className="h-4 w-4 text-blue-700" />
                        <h2 className="text-sm font-semibold text-gray-900">
                            Distribusi Status Berkas
                        </h2>
                    </div>
                    <p className="text-xs text-gray-500">
                        Proporsi permohonan di setiap tahap proses
                    </p>
                </div>
                <span className="font-mono text-xs font-bold text-slate-600">
                    Total {total}
                </span>
            </div>

            <div className="mt-4 space-y-3">
                {STATUS_ORDER.map((statusKey) => {
                    const count = statusCounts[statusKey] ?? 0;
                    const pct =
                        total > 0 ? Math.round((count / total) * 100) : 0;

                    return (
                        <div key={statusKey} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                                <span className="font-medium text-slate-700">
                                    {STATUS_LABELS[statusKey]}
                                </span>
                                <span className="font-mono text-[11px] font-bold text-slate-900">
                                    {count} ({pct}%)
                                </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                <div
                                    className={`h-full rounded-full transition-all ${STATUS_BAR_COLORS[statusKey] ?? 'bg-blue-600'}`}
                                    style={{ width: `${pct}%` }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export function RecentApplicationsCard({
    applications,
}: {
    applications: RecentApplicationSummary[];
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                    <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-blue-700" />
                        <h2 className="text-sm font-semibold text-gray-900">
                            Permohonan Terbaru
                        </h2>
                    </div>
                    <p className="text-xs text-gray-500">
                        5 berkas terakhir yang masuk ke sistem
                    </p>
                </div>
                <Link
                    href="/petugas/pengajuan"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                >
                    <span>Lihat Semua</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                </Link>
            </div>

            {applications.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                    Belum ada permohonan yang masuk.
                </p>
            ) : (
                <div className="mt-4 divide-y divide-slate-100">
                    {applications.map((app) => (
                        <Link
                            key={app.id}
                            href={`/petugas/pengajuan/${app.id}`}
                            className="flex flex-wrap items-center justify-between gap-3 py-3 transition hover:bg-slate-50/70"
                        >
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                    <span className="font-mono text-xs font-bold text-slate-900">
                                        {app.registration_number}
                                    </span>
                                    <span className="truncate text-xs text-slate-600">
                                        • {app.service_name}
                                    </span>
                                </div>
                                <p className="mt-0.5 text-[11px] text-slate-500">
                                    Pemohon: {app.applicant_name}
                                </p>
                            </div>
                            <Badge
                                className={`border-0 text-[10px] font-semibold ${
                                    app.status === 'picked_up'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : (STATUS_COLORS[app.status] ??
                                          'bg-slate-100 text-slate-700')
                                }`}
                            >
                                {STATUS_LABELS[app.status] ?? app.status}
                            </Badge>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
