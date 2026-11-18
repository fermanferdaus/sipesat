import { History } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
    STATUS_COLORS,
    STATUS_LABELS,
    type ApplicationStatus,
    type StatusHistory,
} from '@/types/models';

type Props = {
    histories?: StatusHistory[];
};

export function StaffStatusHistory({ histories = [] }: Props) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                <History className="h-4 w-4 text-blue-700" />
                <div>
                    <h2 className="text-sm font-semibold text-gray-900">
                        Riwayat Rekam Status
                    </h2>
                    <p className="text-xs text-gray-500">
                        Kronologi perubahan dan catatan pemeriksaan berkas
                    </p>
                </div>
            </div>

            {histories.length === 0 ? (
                <p className="py-4 text-xs text-gray-500">
                    Belum ada riwayat status tercatat.
                </p>
            ) : (
                <div className="mt-4 space-y-3">
                    {histories.map((history) => (
                        <div
                            key={history.id}
                            className="rounded-lg border border-gray-100 bg-gray-50/50 p-4"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <Badge
                                        className={
                                            STATUS_COLORS[
                                                history.to_status as ApplicationStatus
                                            ]
                                        }
                                    >
                                        {STATUS_LABELS[
                                            history.to_status as ApplicationStatus
                                        ] ?? history.to_status}
                                    </Badge>
                                    {history.actor?.name && (
                                        <span className="text-[11px] font-medium text-gray-500">
                                            oleh {history.actor.name}
                                        </span>
                                    )}
                                </div>
                                <span className="text-[11px] text-gray-500">
                                    {new Date(
                                        history.created_at,
                                    ).toLocaleDateString('id-ID', {
                                        day: 'numeric',
                                        month: 'short',
                                        year: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                </span>
                            </div>
                            {history.public_note && (
                                <p className="mt-2 text-xs leading-relaxed text-gray-700">
                                    <strong className="text-gray-900">
                                        Catatan Publik:
                                    </strong>{' '}
                                    {history.public_note}
                                </p>
                            )}
                            {history.internal_note && (
                                <p className="mt-1 text-xs leading-relaxed text-blue-800">
                                    <strong className="text-blue-950">
                                        Catatan Internal:
                                    </strong>{' '}
                                    {history.internal_note}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
