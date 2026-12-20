import { useForm } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';
import { InputError } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

export type StaffTransitionPermissions = {
    verify: boolean;
    requestCorrection: boolean;
    reject: boolean;
    startProcessing: boolean;
    readyForPickup: boolean;
    recordPickup: boolean;
};

const ACTION_LABELS: Record<
    string,
    { title: string; desc: string; buttonColor: string }
> = {
    verifikasi: {
        title: 'Verifikasi Pengajuan',
        desc: 'Pastikan seluruh berkas telah sesuai dan sah.',
        buttonColor: '',
    },
    perbaikan: {
        title: 'Minta Perbaikan ke Pemohon',
        desc: 'Berikan instruksi jelas mengenai data atau berkas yang harus direvisi pemohon.',
        buttonColor: 'bg-amber-600 hover:bg-amber-700 text-white',
    },
    tolak: {
        title: 'Tolak Permohonan',
        desc: 'Permohonan akan dihentikan. Catatan alasan penolakan wajib diisi.',
        buttonColor: 'bg-red-600 hover:bg-red-700 text-white',
    },
    proses: {
        title: 'Mulai Pemrosesan Berkas',
        desc: 'Tandai berkas sedang dicetak dan diproses secara fisik.',
        buttonColor: 'bg-indigo-700 hover:bg-indigo-800 text-white',
    },
    'siap-ambil': {
        title: 'Tandai Siap Diambil di Loket',
        desc: 'Surat telah selesai. Sistem akan mengirim notifikasi kepada pemohon untuk hadir ke loket.',
        buttonColor: 'bg-green-700 hover:bg-green-800 text-white',
    },
    serahkan: {
        title: 'Catat Penyerahan Surat Fisik',
        desc: 'Konfirmasi pemohon telah menerima surat fisik di loket dan berkas selesai.',
        buttonColor: 'bg-emerald-700 hover:bg-emerald-800 text-white',
    },
};

type Props = {
    applicationId: number;
    canTransitions: StaffTransitionPermissions;
};

export function StaffActionPanel({ applicationId, canTransitions }: Props) {
    const [action, setAction] = useState<string | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm<{
        public_note: string;
        internal_note: string;
        verification_note: string;
        ready_document: File | null;
        handover_proof: File | null;
    }>({
        public_note: '',
        internal_note: '',
        verification_note: '',
        ready_document: null,
        handover_proof: null,
    });

    const handleAction = (actionType: string) => {
        setAction(actionType);
        reset();
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!action) return;

        post(`/petugas/pengajuan/${applicationId}/${action}`, {
            forceFormData: true,
            onSuccess: () => {
                setAction(null);
                reset();
            },
        });
    };

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
            <div className="border-b border-gray-100 pb-3">
                <h2 className="text-sm font-semibold text-gray-900">
                    Tindakan Operasional Petugas
                </h2>
                <p className="text-xs text-gray-500">
                    Pilih status proses lanjutan sesuai hasil verifikasi berkas
                </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
                {canTransitions.verify && (
                    <Button
                        onClick={() => handleAction('verifikasi')}
                        size="sm"
                    >
                        Verifikasi Berkas
                    </Button>
                )}
                {canTransitions.requestCorrection && (
                    <Button
                        onClick={() => handleAction('perbaikan')}
                        variant="outline"
                        size="sm"
                        className="border-amber-300 text-amber-700 hover:bg-amber-50"
                    >
                        Minta Perbaikan
                    </Button>
                )}
                {canTransitions.reject && (
                    <Button
                        onClick={() => handleAction('tolak')}
                        variant="destructive"
                        size="sm"
                    >
                        Tolak Pengajuan
                    </Button>
                )}
                {canTransitions.startProcessing && (
                    <Button
                        onClick={() => handleAction('proses')}
                        size="sm"
                        className="bg-indigo-700 text-white hover:bg-indigo-800"
                    >
                        Mulai Proses Pembuatan
                    </Button>
                )}
                {canTransitions.readyForPickup && (
                    <Button
                        onClick={() => handleAction('siap-ambil')}
                        size="sm"
                        className="bg-green-700 text-white hover:bg-green-800"
                    >
                        Siap Diambil di Loket
                    </Button>
                )}
                {canTransitions.recordPickup && (
                    <Button
                        onClick={() => handleAction('serahkan')}
                        size="sm"
                        className="bg-emerald-700 text-white hover:bg-emerald-800"
                    >
                        Catat Penyerahan Fisik
                    </Button>
                )}
            </div>

            {action && ACTION_LABELS[action] && (
                <form
                    onSubmit={submit}
                    className="mt-5 rounded-lg border border-blue-200 bg-blue-50/30 p-4"
                >
                    <div>
                        <h3 className="text-sm font-bold text-gray-900">
                            {ACTION_LABELS[action].title}
                        </h3>
                        <p className="text-xs text-gray-500">
                            {ACTION_LABELS[action].desc}
                        </p>
                    </div>

                    <div className="mt-4 space-y-4">
                        {action === 'serahkan' ? (
                            <div>
                                <Label
                                    htmlFor="verification_note"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Catatan Verifikasi Serah Terima Fisik
                                </Label>
                                <textarea
                                    id="verification_note"
                                    value={data.verification_note}
                                    onChange={(e) =>
                                        setData(
                                            'verification_note',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Contoh: Telah dicocokkan dengan e-KTP asli dan diserahkan langsung kepada pemohon..."
                                    className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-xs focus:border-blue-700 focus:ring-1 focus:ring-blue-700 focus:outline-none sm:text-sm"
                                    rows={3}
                                />
                                <InputError
                                    message={errors.verification_note}
                                    className="mt-1"
                                />
                            </div>
                        ) : (
                            <div>
                                <Label
                                    htmlFor="public_note"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Catatan untuk Pemohon
                                    {(action === 'perbaikan' ||
                                        action === 'tolak') && (
                                        <span className="text-red-600">
                                            {' '}
                                            * (Wajib diisi)
                                        </span>
                                    )}
                                </Label>
                                <textarea
                                    id="public_note"
                                    value={data.public_note}
                                    onChange={(e) =>
                                        setData('public_note', e.target.value)
                                    }
                                    required={
                                        action === 'perbaikan' ||
                                        action === 'tolak'
                                    }
                                    placeholder="Tulis alasan atau instruksi spesifik kepada pemohon..."
                                    className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-xs focus:border-blue-700 focus:ring-1 focus:ring-blue-700 focus:outline-none sm:text-sm"
                                    rows={3}
                                />
                                <InputError
                                    message={errors.public_note}
                                    className="mt-1"
                                />
                            </div>
                        )}

                        <div>
                            <Label
                                htmlFor="internal_note"
                                className="text-xs font-semibold text-gray-700"
                            >
                                Catatan Internal Petugas (Opsional)
                            </Label>
                            <textarea
                                id="internal_note"
                                value={data.internal_note}
                                onChange={(e) =>
                                    setData('internal_note', e.target.value)
                                }
                                placeholder="Catatan rahasia yang hanya dapat dilihat oleh sesama petugas / admin..."
                                className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-xs focus:border-blue-700 focus:ring-1 focus:ring-blue-700 focus:outline-none sm:text-sm"
                                rows={2}
                            />
                            <InputError
                                message={errors.internal_note}
                                className="mt-1"
                            />
                        </div>

                        {action === 'siap-ambil' && (
                            <div>
                                <Label
                                    htmlFor="ready_document"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Unggah Salinan / Draft Surat Jadi (Opsional,
                                    PDF/JPG/PNG maks 5MB)
                                </Label>
                                <input
                                    id="ready_document"
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) =>
                                        setData(
                                            'ready_document',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                    className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-700 file:mr-3 file:rounded-full file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
                                />
                                <InputError
                                    message={errors.ready_document}
                                    className="mt-1"
                                />
                            </div>
                        )}

                        {action === 'serahkan' && (
                            <div>
                                <Label
                                    htmlFor="handover_proof"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Unggah Foto / Scan Bukti Serah Terima Fisik
                                    (Opsional, PDF/JPG/PNG maks 5MB)
                                </Label>
                                <input
                                    id="handover_proof"
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) =>
                                        setData(
                                            'handover_proof',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                    className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-700 file:mr-3 file:rounded-full file:border-0 file:bg-emerald-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
                                />
                                <InputError
                                    message={errors.handover_proof}
                                    className="mt-1"
                                />
                            </div>
                        )}
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                        <Button
                            type="submit"
                            disabled={processing}
                            size="sm"
                            className={ACTION_LABELS[action].buttonColor}
                        >
                            {processing
                                ? 'Memproses...'
                                : 'Konfirmasi & Simpan Status'}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setAction(null)}
                            size="sm"
                        >
                            Batal
                        </Button>
                    </div>
                </form>
            )}
        </div>
    );
}
