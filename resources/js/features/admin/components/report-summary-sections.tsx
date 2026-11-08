import { Badge } from '@/components/ui/badge';
import { STATUS_LABELS, type ApplicationStatus } from '@/types/models';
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
            <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                    <span className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
                        Total Berkas Masuk
                    </span>
                    <p className="mt-2 text-3xl font-extrabold text-gray-900">
                        {report.total}
                    </p>
                    <p className="mt-1 text-[11px] text-gray-400">
                        Periode yang difilter
                    </p>
                </div>
                <div className="rounded-xl border border-green-100 bg-green-50/40 p-5 shadow-xs">
                    <span className="text-xs font-semibold tracking-wide text-green-700 uppercase">
                        Terverifikasi & Selesai
                    </span>
                    <p className="mt-2 text-3xl font-extrabold text-green-700">
                        {(report.byStatus.verified ?? 0) +
                            (report.byStatus.ready_for_pickup ?? 0) +
                            (report.byStatus.picked_up ?? 0)}
                    </p>
                    <p className="mt-1 text-[11px] text-green-600/80">
                        Lolos syarat administrasi
                    </p>
                </div>
                <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-5 shadow-xs">
                    <span className="text-xs font-semibold tracking-wide text-blue-700 uppercase">
                        Fisik Diserahkan
                    </span>
                    <p className="mt-2 text-3xl font-extrabold text-blue-700">
                        {report.byStatus.picked_up ?? 0}
                    </p>
                    <p className="mt-1 text-[11px] text-blue-600/80">
                        Tuntas diambil di loket polres
                    </p>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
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
                                <span className="text-xs font-medium text-gray-700">
                                    {STATUS_LABELS[st as ApplicationStatus] ??
                                        st}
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

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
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

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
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
                                                variant="outline"
                                                className="text-[11px]"
                                            >
                                                {STATUS_LABELS[app.status] ??
                                                    app.status}
                                            </Badge>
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
