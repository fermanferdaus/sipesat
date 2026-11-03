import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Download, FileText, History } from 'lucide-react';
import { FormEventHandler, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { InputError } from '@/components/feedback/input-error';
import {
    STATUS_LABELS,
    STATUS_COLORS,
    type Application,
    type ApplicationStatus,
} from '@/types/models';

type Props = {
    application: Application;
    canTransitions: {
        verify: boolean;
        requestCorrection: boolean;
        reject: boolean;
        startProcessing: boolean;
        readyForPickup: boolean;
        recordPickup: boolean;
    };
};

export default function StaffShowApplication({
    application,
    canTransitions,
}: Props) {
    const { flash } = usePage().props;
    const [action, setAction] = useState<string | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        public_note: '',
        internal_note: '',
    });

    const handleAction = (actionType: string) => {
        setAction(actionType);
        reset();
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!action) return;

        post(`/petugas/pengajuan/${application.id}/${action}`, {
            onSuccess: () => {
                setAction(null);
                reset();
            },
        });
    };

    const actionLabels: Record<
        string,
        { title: string; desc: string; buttonColor: string }
    > = {
        verifikasi: {
            title: 'Verifikasi Pengajuan',
            desc: 'Pastikan seluruh berkas telah sesuai dan sah.',
            buttonColor: 'bg-blue-700 hover:bg-blue-800 text-white',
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

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Petugas', href: '/petugas/dashboard' },
                { title: 'Antrean', href: '/petugas/pengajuan' },
                {
                    title: application.registration_number,
                    href: `/petugas/pengajuan/${application.id}`,
                },
            ]}
        >
            <Head
                title={`Pemeriksaan ${application.registration_number} - SIPESAT`}
            />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                {/* Back Link */}
                <div className="flex items-center gap-2">
                    <Link
                        href="/petugas/pengajuan"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-blue-700"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Kembali ke Antrean Pengajuan</span>
                    </Link>
                </div>

                {flash?.message && (
                    <div
                        className={`rounded-lg border p-3.5 text-xs font-medium ${
                            flash.type === 'error'
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : 'border-green-200 bg-green-50 text-green-700'
                        }`}
                    >
                        {flash.message}
                    </div>
                )}

                {/* Primary Overview Card */}
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs sm:p-6">
                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="font-mono text-lg font-bold text-gray-900 sm:text-xl">
                                    {application.registration_number}
                                </h1>
                                <Badge
                                    className={
                                        STATUS_COLORS[
                                            application.status as ApplicationStatus
                                        ]
                                    }
                                >
                                    {STATUS_LABELS[
                                        application.status as ApplicationStatus
                                    ] ?? application.status}
                                </Badge>
                            </div>
                            <p className="mt-1 text-sm font-medium text-gray-700">
                                {application.service?.name}
                            </p>
                        </div>
                        <div className="text-xs text-gray-500 sm:text-right">
                            <span className="block text-[11px] text-gray-400">
                                Pemohon
                            </span>
                            <span className="font-semibold text-gray-800">
                                {application.user?.name || 'Masyarakat'}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-gray-400">
                                {application.user?.email}
                            </span>
                        </div>
                    </div>

                    <div className="mt-4 grid gap-4 text-xs text-gray-600 sm:grid-cols-2">
                        <div>
                            <span className="block text-[11px] text-gray-400">
                                Waktu Diajukan
                            </span>
                            <span className="font-medium text-gray-800">
                                {new Date(
                                    application.created_at,
                                ).toLocaleDateString('id-ID', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </span>
                        </div>
                        <div>
                            <span className="block text-[11px] text-gray-400">
                                Pembaruan Terakhir
                            </span>
                            <span className="font-medium text-gray-800">
                                {new Date(
                                    application.updated_at,
                                ).toLocaleDateString('id-ID', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Form Data & Submitted Fields */}
                {application.form_data &&
                    Object.keys(application.form_data).length > 0 && (
                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                            <div className="border-b border-gray-100 pb-3">
                                <h2 className="text-sm font-semibold text-gray-900">
                                    Isian Formulir Pemohon
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Data spesifik yang diisi saat pengajuan
                                </p>
                            </div>
                            <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                {Object.entries(application.form_data).map(
                                    ([key, value]) => (
                                        <div
                                            key={key}
                                            className="rounded-lg border border-gray-100 bg-gray-50/50 p-3.5"
                                        >
                                            <span className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                                                {key.replace(/_/g, ' ')}
                                            </span>
                                            <p className="mt-1 text-xs font-medium text-gray-900">
                                                {String(value)}
                                            </p>
                                        </div>
                                    ),
                                )}
                            </div>
                        </div>
                    )}

                {/* Uploaded Documents for Verification */}
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                    <div className="border-b border-gray-100 pb-3">
                        <h2 className="text-sm font-semibold text-gray-900">
                            Berkas Digital Unggahan
                        </h2>
                        <p className="text-xs text-gray-500">
                            Pemeriksaan kelayakan dan keabsahan dokumen
                            persyaratan
                        </p>
                    </div>

                    {!application.documents ||
                    application.documents.length === 0 ? (
                        <p className="py-4 text-xs text-gray-500">
                            Tidak ada dokumen digital terlampir.
                        </p>
                    ) : (
                        <div className="mt-3 divide-y divide-gray-100">
                            {application.documents.map((doc) => (
                                <div
                                    key={doc.id}
                                    className="flex items-center justify-between py-3"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <FileText className="h-4 w-4 text-blue-700" />
                                        <div>
                                            <p className="text-xs font-semibold text-gray-800">
                                                {doc.requirement?.label ||
                                                    doc.original_filename}
                                            </p>
                                            <p className="text-[11px] text-gray-400">
                                                {doc.original_filename} •{' '}
                                                {Math.round(
                                                    doc.file_size / 1024,
                                                )}{' '}
                                                KB
                                            </p>
                                        </div>
                                    </div>
                                    <Button
                                        asChild
                                        variant="outline"
                                        size="sm"
                                        className="h-8 gap-1.5 text-xs"
                                    >
                                        <a
                                            href={`/dokumen/${doc.id}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <Download className="h-3.5 w-3.5" />
                                            <span>Unduh & Periksa</span>
                                        </a>
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Action Bar */}
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                    <div className="border-b border-gray-100 pb-3">
                        <h2 className="text-sm font-semibold text-gray-900">
                            Tindakan Operasional Petugas
                        </h2>
                        <p className="text-xs text-gray-500">
                            Pilih status proses lanjutan sesuai hasil verifikasi
                            berkas
                        </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2.5">
                        {canTransitions.verify && (
                            <Button
                                onClick={() => handleAction('verifikasi')}
                                size="sm"
                                className="bg-blue-700 text-white hover:bg-blue-800"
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

                    {/* Active Action Form */}
                    {action && actionLabels[action] && (
                        <form
                            onSubmit={submit}
                            className="mt-5 rounded-lg border border-blue-200 bg-blue-50/30 p-4"
                        >
                            <div>
                                <h3 className="text-sm font-bold text-gray-900">
                                    {actionLabels[action].title}
                                </h3>
                                <p className="text-xs text-gray-500">
                                    {actionLabels[action].desc}
                                </p>
                            </div>

                            <div className="mt-4 space-y-4">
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
                                            setData(
                                                'public_note',
                                                e.target.value,
                                            )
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
                                            setData(
                                                'internal_note',
                                                e.target.value,
                                            )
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
                            </div>

                            <div className="mt-4 flex items-center gap-2">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    size="sm"
                                    className={actionLabels[action].buttonColor}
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

                {/* Status Timeline */}
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                    <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                        <History className="h-4 w-4 text-blue-700" />
                        <div>
                            <h2 className="text-sm font-semibold text-gray-900">
                                Riwayat Rekam Status
                            </h2>
                            <p className="text-xs text-gray-500">
                                Kronologi transisi dan catatan audit status
                                berkas
                            </p>
                        </div>
                    </div>

                    {!application.status_histories ||
                    application.status_histories.length === 0 ? (
                        <p className="py-4 text-xs text-gray-500">
                            Belum ada riwayat status tercatat.
                        </p>
                    ) : (
                        <div className="mt-4 space-y-3">
                            {application.status_histories.map((history) => (
                                <div
                                    key={history.id}
                                    className="rounded-lg border border-gray-100 bg-gray-50/50 p-4"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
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
            </div>
        </AppLayout>
    );
}
