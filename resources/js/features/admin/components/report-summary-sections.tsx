import { Badge } from '@/components/ui/badge';
import {
    STATUS_COLORS,
    STATUS_LABELS,
    type ApplicationStatus,
} from '@/types/models';
import {
    formatDateIndo,
    type ReportApplicationItem,
} from '../utils/generate-report-pdf';

export type ReportStatsData = {
    total: number;
    byStatus: Record<ApplicationStatus, number>;
    byService: Array<{ service: string; count: number }>;
};

type Props = {
    report: ReportStatsData;
    applications: ReportApplicationItem[];
};

export function ReportSummarySections({ report, applications }: Props) {
    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border-2 border-blue-600 bg-blue-50/70 p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                    <span className="font-mono text-xs font-bold tracking-wider text-blue-900 uppercase">
                        Total Berkas Masuk
                    </span>
                    <p className="mt-2 text-3xl font-extrabold text-blue-700">
                        {report.total}
                    </p>
                    <p className="mt-1 text-xs text-blue-950/70">
                        Periode yang difilter
                    </p>
                </div>
                <div className="rounded-2xl border-2 border-emerald-600 bg-emerald-50/70 p-6 shadow-[8px_8px_0_0_rgba(5,150,105,0.15)]">
                    <span className="font-mono text-xs font-bold tracking-wider text-emerald-800 uppercase">
                        Terverifikasi & Selesai
                    </span>
                    <p className="mt-2 text-3xl font-extrabold text-emerald-900">
                        {(report.byStatus.verified ?? 0) +
                            (report.byStatus.ready_for_pickup ?? 0) +
                            (report.byStatus.picked_up ?? 0)}
                    </p>
                    <p className="mt-1 text-xs text-emerald-700">
                        Lolos syarat administrasi
                    </p>
                </div>
                <div className="rounded-2xl border-2 border-amber-500 bg-amber-50/70 p-6 shadow-[8px_8px_0_0_rgba(245,158,11,0.15)]">
                    <span className="font-mono text-xs font-bold tracking-wider text-amber-800 uppercase">
                        Siap Diambil
                    </span>
                    <p className="mt-2 text-3xl font-extrabold text-amber-900">
                        {report.byStatus.ready_for_pickup ?? 0}
                    </p>
                    <p className="mt-1 text-xs text-amber-800">
                        Menunggu diambil oleh pemohon
                    </p>
                </div>
                <div className="rounded-2xl border-2 border-blue-700 bg-blue-700 p-6 text-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                    <span className="font-mono text-xs font-bold tracking-wider text-blue-200 uppercase">
                        Dokumen Diterima Masyarakat
                    </span>
                    <p className="mt-2 text-3xl font-extrabold text-white">
                        {report.byStatus.picked_up ?? 0}
                    </p>
                    <p className="mt-1 text-xs text-blue-100">
                        Dokumen fisik sudah diterima di loket polres
                    </p>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                    <div className="border-b border-gray-100 pb-3">
                        <h2 className="text-sm font-semibold text-gray-900">
                            Distribusi Berdasarkan Status
                        </h2>
                        <p className="text-xs text-gray-500">
                            Jumlah pengajuan pada setiap tahap siklus
                        </p>
                    </div>
                    <div className="mt-4 space-y-2.5">
                        {Object.entries(report.byStatus).map(([st, count]) => (
                            <div
                                key={st}
                                className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50/50 p-3"
                            >
                                <span className="flex items-center gap-2 text-xs font-medium text-gray-700">
                                    <Badge
                                        className={`border-0 text-[11px] font-semibold ${STATUS_COLORS[st as ApplicationStatus] ?? 'bg-slate-100 text-slate-700'}`}
                                    >
                                        {STATUS_LABELS[
                                            st as ApplicationStatus
                                        ] ?? st}
                                    </Badge>
                                </span>
                                <Badge
                                    variant="outline"
                                    className="font-mono text-xs font-bold"
                                >
                                    {count}
                                </Badge>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                    <div className="border-b border-gray-100 pb-3">
                        <h2 className="text-sm font-semibold text-gray-900">
                            Distribusi Berdasarkan Layanan
                        </h2>
                        <p className="text-xs text-gray-500">
                            Surat yang paling banyak diajukan oleh masyarakat
                        </p>
                    </div>
                    <div className="mt-4 space-y-2.5">
                        {report.byService.map((item, i) => (
                            <div
                                key={i}
                                className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50/50 p-3"
                            >
                                <span className="text-xs font-medium text-gray-700">
                                    {item.service}
                                </span>
                                <Badge
                                    variant="outline"
                                    className="border-blue-200 font-mono text-xs font-bold text-blue-700"
                                >
                                    {item.count} berkas
                                </Badge>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <div>
                        <h2 className="text-sm font-semibold text-gray-900">
                            Rincian Berkas Permohonan
                        </h2>
                        <p className="text-xs text-gray-500">
                            Berkas permohonan yang disertakan dalam cetak PDF (
                            {applications.length} berkas)
                        </p>
                    </div>
                </div>

                <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-gray-50 text-gray-700">
                            <tr>
                                <th className="px-3 py-2.5 font-semibold">
                                    No
                                </th>
                                <th className="px-3 py-2.5 font-semibold">
                                    No. Registrasi
                                </th>
                                <th className="px-3 py-2.5 font-semibold">
                                    Tanggal
                                </th>
                                <th className="px-3 py-2.5 font-semibold">
                                    Pemohon
                                </th>
                                <th className="px-3 py-2.5 font-semibold">
                                    Layanan
                                </th>
                                <th className="px-3 py-2.5 font-semibold">
                                    Status
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {applications.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="py-6 text-center text-gray-400"
                                    >
                                        Tidak ada data pengajuan
                                    </td>
                                </tr>
                            ) : (
                                applications.map((app, idx) => (
                                    <tr
                                        key={app.id}
                                        className="hover:bg-gray-50/60"
                                    >
                                        <td className="px-3 py-2.5 text-gray-500">
                                            {idx + 1}
                                        </td>
                                        <td className="px-3 py-2.5 font-mono font-medium text-gray-900">
                                            {app.registration_number}
                                        </td>
                                        <td className="px-3 py-2.5 text-gray-600">
                                            {formatDateIndo(app.created_at)}
                                        </td>
                                        <td className="px-3 py-2.5 text-gray-900">
                                            {app.user?.name ?? '-'}
                                        </td>
                                        <td className="px-3 py-2.5 text-gray-700">
                                            {app.service?.name ?? '-'}
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <Badge
                                                className={`border-0 text-[11px] font-semibold ${
                                                    app.status === 'picked_up'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : (STATUS_COLORS[
                                                              app.status
                                                          ] ??
                                                          'bg-slate-100 text-slate-700')
                                                }`}
                                            >
                                                {STATUS_LABELS[app.status] ??
                                                    app.status}
                                            </Badge>
                                            {app.status === 'picked_up' && (
                                                <p className="mt-1 text-[10px] font-medium text-emerald-700">
                                                    Dokumen sudah diterima
                                                    masyarakat
                                                </p>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
