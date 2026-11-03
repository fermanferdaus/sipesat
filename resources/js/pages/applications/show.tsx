import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Download,
    FileText,
    History,
    MapPin,
    RotateCcw,
} from 'lucide-react';
import { FormEventHandler, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
};

export default function ShowApplication({ application }: Props) {
    const { flash } = usePage().props;
    const [isResubmitting, setIsResubmitting] = useState(false);
    const [files, setFiles] = useState<Record<number, File>>({});

    const { data, setData, post, processing, errors } = useForm<
        Record<string, string>
    >({});

    const canResubmit = application.status === 'needs_correction';

    const handleFileChange = (reqId: number, file: File | null) => {
        if (file) {
            setFiles((prev) => ({ ...prev, [reqId]: file }));
        } else {
            setFiles((prev) => {
                const updated = { ...prev };
                delete updated[reqId];
                return updated;
            });
        }
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
            formData.append(`form_data[${key}]`, value);
        });
        Object.entries(files).forEach(([reqId, file]) => {
            formData.append(`documents[${reqId}]`, file);
        });

        post(`/pengajuan/${application.id}/kirim-ulang`, {
            forceFormData: true,
            onSuccess: () => setIsResubmitting(false),
        });
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Pengajuan Saya', href: '/pengajuan' },
                {
                    title: application.registration_number,
                    href: `/pengajuan/${application.id}`,
                },
            ]}
        >
            <Head
                title={`Permohonan ${application.registration_number} - SIPESAT`}
            />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                {/* Back button */}
                <div className="flex items-center gap-2">
                    <Link
                        href="/pengajuan"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-blue-700"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Kembali ke Daftar Pengajuan</span>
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
                                Waktu Pengajuan
                            </span>
                            <span className="font-medium text-gray-700">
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
                    </div>

                    {/* Instruction Box if Ready for Pickup */}
                    {application.status === 'ready_for_pickup' && (
                        <div className="mt-5 rounded-lg border border-green-200 bg-green-50/70 p-4">
                            <div className="flex items-start gap-2.5">
                                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-green-700" />
                                <div>
                                    <h2 className="text-xs font-bold tracking-wide text-green-900 uppercase">
                                        Surat Selesai — Silakan Ambil di Loket
                                        Pelayanan
                                    </h2>
                                    <p className="mt-1 text-xs leading-relaxed text-green-800">
                                        {application.service
                                            ?.pickup_instructions ||
                                            'Harap membawa nomor registrasi ini dan dokumen fisik asli ke loket pelayanan Polres Tulang Bawang Barat pada jam kerja.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Correction Notice Box */}
                    {canResubmit && (
                        <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50/70 p-4">
                            <div className="flex items-start gap-2.5">
                                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                                <div className="flex-1">
                                    <h2 className="text-xs font-bold tracking-wide text-amber-900 uppercase">
                                        Permohonan Memerlukan Perbaikan Berkas
                                    </h2>
                                    <p className="mt-1 text-xs text-amber-800">
                                        Petugas telah memeriksa berkas Anda dan
                                        memberikan catatan perbaikan. Silakan
                                        periksa riwayat status di bawah dan
                                        kirim ulang perbaikan.
                                    </p>
                                    {!isResubmitting && (
                                        <Button
                                            onClick={() =>
                                                setIsResubmitting(true)
                                            }
                                            size="sm"
                                            className="mt-3 gap-1.5 bg-amber-600 text-white hover:bg-amber-700"
                                        >
                                            <RotateCcw className="h-3.5 w-3.5" />
                                            <span>Buka Formulir Perbaikan</span>
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Resubmission Form (when active) */}
                {canResubmit && isResubmitting && (
                    <div className="rounded-xl border border-amber-300 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                            <h2 className="text-sm font-semibold text-gray-900">
                                Formulir Kirim Ulang Perbaikan
                            </h2>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setIsResubmitting(false)}
                                className="text-xs text-gray-500"
                            >
                                Tutup
                            </Button>
                        </div>

                        <form onSubmit={submit} className="mt-4 space-y-4">
                            {application.service?.form_fields &&
                                application.service.form_fields.map((field) => (
                                    <div key={field.id}>
                                        <Label
                                            htmlFor={field.field_key}
                                            className="text-xs font-semibold text-gray-700"
                                        >
                                            {field.label}
                                        </Label>
                                        <Input
                                            id={field.field_key}
                                            type={field.field_type}
                                            value={data[field.field_key] ?? ''}
                                            onChange={(e) =>
                                                setData(
                                                    field.field_key,
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Perbarui jika diminta..."
                                            className="mt-1 text-xs sm:text-sm"
                                        />
                                        <InputError
                                            message={
                                                errors[
                                                    `form_data.${field.field_key}`
                                                ]
                                            }
                                            className="mt-1"
                                        />
                                    </div>
                                ))}

                            {application.service?.requirements &&
                                application.service.requirements
                                    .filter((req) => req.is_online_upload)
                                    .map((req) => (
                                        <div
                                            key={req.id}
                                            className="rounded-lg border border-gray-100 bg-gray-50/50 p-3.5"
                                        >
                                            <Label
                                                htmlFor={`doc_${req.id}`}
                                                className="text-xs font-semibold text-gray-900"
                                            >
                                                Unggah Ulang {req.label}
                                            </Label>
                                            <p className="mt-0.5 text-[11px] text-gray-500">
                                                Pilih file baru jika dokumen ini
                                                yang perlu direvisi
                                            </p>
                                            <Input
                                                id={`doc_${req.id}`}
                                                type="file"
                                                onChange={(e) =>
                                                    handleFileChange(
                                                        req.id,
                                                        e.target.files?.[0] ??
                                                            null,
                                                    )
                                                }
                                                accept={
                                                    req.allowed_file_types ||
                                                    '.pdf,.jpg,.jpeg,.png'
                                                }
                                                className="mt-2 bg-white text-xs"
                                            />
                                        </div>
                                    ))}

                            <div className="flex gap-2 pt-2">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    size="sm"
                                    className="bg-blue-700 text-white hover:bg-blue-800"
                                >
                                    {processing
                                        ? 'Mengirim...'
                                        : 'Kirim Perbaikan'}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsResubmitting(false)}
                                    size="sm"
                                >
                                    Batal
                                </Button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Uploaded Documents List */}
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                    <div className="border-b border-gray-100 pb-3">
                        <h2 className="text-sm font-semibold text-gray-900">
                            Berkas Terlampir
                        </h2>
                        <p className="text-xs text-gray-500">
                            Dokumen yang Anda kirimkan untuk proses permohonan
                            ini
                        </p>
                    </div>

                    {!application.documents ||
                    application.documents.length === 0 ? (
                        <p className="py-4 text-xs text-gray-500">
                            Tidak ada berkas digital terunggah.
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
                                            <span>Unduh</span>
                                        </a>
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Status Timeline */}
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                    <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                        <History className="h-4 w-4 text-blue-700" />
                        <div>
                            <h2 className="text-sm font-semibold text-gray-900">
                                Riwayat Perubahan Status
                            </h2>
                            <p className="text-xs text-gray-500">
                                Catatan perjalanan verifikasi berkas oleh
                                petugas pelayanan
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
                                            {history.public_note}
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
