import { History } from 'lucide-react';
import {
    STATUS_LABELS,
    type Application,
    type ApplicationStatus,
} from '@/types/models';

type Props = {
    application: Application;
};

export function ApplicationStatusTimeline({ application }: Props) {
    return (
        <>
            {application.form_data &&
                Object.keys(application.form_data).length > 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                        <div className="border-b border-slate-100 pb-4">
                            <h2 className="text-base font-bold text-slate-900">
                                Rincian Formulir Permohonan
                            </h2>
                            <p className="text-xs text-slate-500">
                                Data isian yang Anda cantumkan pada permohonan
                                layanan ini
                            </p>
                        </div>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            {Object.entries(application.form_data).map(
                                ([key, value]) => {
                                    const fieldLabel =
                                        application.service?.form_fields?.find(
                                            (f) => f.field_key === key,
                                        )?.label ?? key.replace(/_/g, ' ');

                                    const displayVal =
                                        typeof value === 'string' ||
                                        typeof value === 'number' ||
                                        typeof value === 'boolean'
                                            ? String(value)
                                            : '-';

                                    return (
                                        <div
                                            key={key}
                                            className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                                        >
                                            <span className="font-mono text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                                                {fieldLabel}
                                            </span>
                                            <p className="mt-1 text-sm font-semibold text-slate-900">
                                                {displayVal || '-'}
                                            </p>
                                        </div>
                                    );
                                },
                            )}
                        </div>
                    </div>
                )}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                    <History className="h-5 w-5 text-blue-700" />
                    <div>
                        <h2 className="text-base font-bold text-slate-900">
                            Riwayat Perjalanan Berkas
                        </h2>
                        <p className="text-xs text-slate-500">
                            Catatan perjalanan verifikasi berkas oleh petugas
                            pelayanan resmi
                        </p>
                    </div>
                </div>

                {!application.status_histories ||
                application.status_histories.length === 0 ? (
                    <p className="py-6 text-xs text-slate-500">
                        Belum ada riwayat status tercatat.
                    </p>
                ) : (
                    <div className="mt-5 space-y-3">
                        {application.status_histories.map((history) => (
                            <div
                                key={history.id}
                                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-mono text-xs font-bold tracking-wider text-blue-700 uppercase">
                                        {STATUS_LABELS[
                                            history.to_status as ApplicationStatus
                                        ] ?? history.to_status}
                                    </span>
                                    <span className="font-mono text-xs text-slate-500">
                                        {new Date(
                                            history.created_at,
                                        ).toLocaleDateString('id-ID', {
                                            day: 'numeric',
                                            month: 'short',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })}{' '}
                                        WIB
                                    </span>
                                </div>
                                {history.public_note && (
                                    <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                                        {history.public_note}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
