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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { InputError } from '@/components/feedback/input-error';
import {
    STATUS_LABELS,
    type Application,
    type ApplicationStatus,
} from '@/types/models';

type Props = {
    application: Application;
};

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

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
                title={`Permohonan ${application.registration_number} — SIPESAT`}
            />

            <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
                {/* Back button */}
                <div className="flex items-center gap-2">
                    <Link
                        href="/pengajuan"
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-wider text-slate-500 uppercase transition-colors hover:text-blue-700"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Kembali ke Daftar Pengajuan</span>
                    </Link>
                </div>

                {flash?.message && (
                    <div
                        className={`rounded-2xl border p-4 text-xs font-semibold ${
                            flash.type === 'error'
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : 'border-blue-200 bg-blue-50 text-blue-700'
                        }`}
                    >
                        {flash.message}
                    </div>
                )}

                {/* Hero Blue Overview Card */}
                <div className="relative overflow-hidden rounded-2xl bg-blue-600 p-6 text-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                    <div
                        aria-hidden
                        className="absolute inset-0"
                        style={{ backgroundImage: gridPattern }}
                    />
                    <div className="relative">
                        <div className="flex flex-col justify-between gap-4 border-b border-white/20 pb-6 sm:flex-row sm:items-center">
                            <div>
                                <p className="font-mono text-xs font-bold tracking-[0.2em] text-blue-200 uppercase">
                                    Nomor Registrasi Berkas
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-3">
                                    <h1 className="font-mono text-2xl font-extrabold text-white sm:text-3xl">
                                        {application.registration_number}
                                    </h1>
                                    <span className="rounded-full bg-white px-3.5 py-1 font-mono text-xs font-bold tracking-wider text-blue-700 uppercase shadow-[2px_2px_0_0_#1e3a8a]">
                                        {STATUS_LABELS[
                                            application.status as ApplicationStatus
                                        ] ?? application.status}
                                    </span>
                                </div>
                                <p className="mt-2 text-sm font-semibold text-blue-100">
                                    {application.service?.name}
                                </p>
                            </div>
                            <div className="text-xs text-blue-200 sm:text-right">
                                <span className="block font-mono text-[11px] font-bold tracking-wider text-blue-200 uppercase">
                                    Waktu Pengajuan
                                </span>
                                <span className="mt-1 block font-mono text-sm font-bold text-white">
                                    {new Date(
                                        application.created_at,
                                    ).toLocaleDateString('id-ID', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}{' '}
                                    WIB
                                </span>
                            </div>
                        </div>

                        {/* Instruction Box if Ready for Pickup */}
                        {application.status === 'ready_for_pickup' && (
                            <div className="mt-6 rounded-2xl border-2 border-emerald-400 bg-emerald-500/20 p-5 backdrop-blur-none">
                                <div className="flex items-start gap-3">
                                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                                    <div>
                                        <h2 className="font-mono text-xs font-bold tracking-wider text-emerald-200 uppercase">
                                            Surat Selesai — Silakan Ambil di
                                            Loket Pelayanan
                                        </h2>
                                        <p className="mt-1.5 text-xs leading-relaxed text-white">
                                            {application.service
                                                ?.pickup_instructions ||
                                                'Harap membawa nomor registrasi ini dan dokumen fisik asli ke loket pelayanan Polres Tulang Bawang Barat pada jam operasional kerja.'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Correction Notice Box */}
                        {canResubmit && (
                            <div className="mt-6 rounded-2xl border-2 border-amber-400 bg-amber-500/20 p-5">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                                    <div className="flex-1">
                                        <h2 className="font-mono text-xs font-bold tracking-wider text-amber-200 uppercase">
                                            Permohonan Memerlukan Perbaikan
                                            Berkas
                                        </h2>
                                        <p className="mt-1.5 text-xs leading-relaxed text-white">
                                            Petugas telah memeriksa berkas Anda
                                            dan memberikan catatan perbaikan.
                                            Silakan periksa riwayat status di
                                            bawah dan kirim ulang berkas
                                            perbaikan.
                                        </p>
                                        {!isResubmitting && (
                                            <Button
                                                onClick={() =>
                                                    setIsResubmitting(true)
                                                }
                                                size="sm"
                                                className="mt-4 rounded-full bg-white px-6 py-2 text-xs font-semibold text-amber-900 shadow-[3px_4px_0_0_#78350f] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-amber-50 hover:shadow-none"
                                            >
                                                <RotateCcw className="h-3.5 w-3.5 text-amber-700" />
                                                <span>
                                                    Buka Formulir Perbaikan
                                                </span>
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Resubmission Form (when active) */}
                {canResubmit && isResubmitting && (
                    <div className="rounded-2xl border-2 border-blue-700 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Formulir Kirim Ulang Perbaikan Berkas
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Perbarui isian atau unggah ulang berkas yang
                                    diminta petugas
                                </p>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setIsResubmitting(false)}
                                className="rounded-full border-slate-300 text-xs font-semibold text-slate-600"
                            >
                                Tutup
                            </Button>
                        </div>

                        <form onSubmit={submit} className="mt-6 space-y-5">
                            {application.service?.form_fields &&
                                application.service.form_fields.map((field) => (
                                    <div key={field.id}>
                                        <Label
                                            htmlFor={field.field_key}
                                            className="text-xs font-bold tracking-wider text-slate-700 uppercase"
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
                                            placeholder="Perbarui jika diminta catatan petugas..."
                                            className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                                        />
                                        <InputError
                                            message={
                                                errors[
                                                    `form_data.${field.field_key}`
                                                ]
                                            }
                                            className="mt-1.5"
                                        />
                                    </div>
                                ))}

                            {application.service?.requirements &&
                                application.service.requirements
                                    .filter((req) => req.is_online_upload)
                                    .map((req) => (
                                        <div
                                            key={req.id}
                                            className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5"
                                        >
                                            <Label
                                                htmlFor={`doc_${req.id}`}
                                                className="text-xs font-bold tracking-wider text-slate-900 uppercase"
                                            >
                                                Unggah Ulang: {req.label}
                                            </Label>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                Pilih file baru jika dokumen ini
                                                yang diminta untuk direvisi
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
                                                className="mt-3 h-11 rounded-xl border-slate-300 bg-white text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:font-mono file:text-xs file:font-semibold file:text-blue-700"
                                            />
                                        </div>
                                    ))}

                            <div className="flex flex-wrap gap-3 pt-3">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="h-11 rounded-full bg-blue-600 px-8 text-sm font-semibold text-white shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                                >
                                    {processing
                                        ? 'Mengirim Perbaikan...'
                                        : 'Kirim Perbaikan'}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsResubmitting(false)}
                                    className="h-11 rounded-full border-slate-300 px-6 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    Batal
                                </Button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Uploaded Documents List */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                    <div className="border-b border-slate-100 pb-4">
                        <h2 className="text-base font-bold text-slate-900">
                            Berkas Terlampir
                        </h2>
                        <p className="text-xs text-slate-500">
                            Dokumen digital yang Anda kirimkan untuk proses
                            permohonan ini
                        </p>
                    </div>

                    {!application.documents ||
                    application.documents.length === 0 ? (
                        <p className="py-6 text-xs text-slate-500">
                            Tidak ada berkas digital terunggah.
                        </p>
                    ) : (
                        <div className="mt-4 divide-y divide-slate-100">
                            {application.documents.map((doc) => (
                                <div
                                    key={doc.id}
                                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center sm:px-2"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                                            <FileText className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">
                                                {doc.requirement?.label ||
                                                    doc.original_filename}
                                            </p>
                                            <p className="font-mono text-xs text-slate-500">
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
                                        className="h-9 rounded-full border-slate-300 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                        <a
                                            href={`/dokumen/${doc.id}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="gap-1.5"
                                        >
                                            <Download className="h-3.5 w-3.5 text-blue-700" />
                                            <span>Unduh Berkas</span>
                                        </a>
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Status Timeline */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                    <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                        <History className="h-5 w-5 text-blue-700" />
                        <div>
                            <h2 className="text-base font-bold text-slate-900">
                                Riwayat Perjalanan Berkas
                            </h2>
                            <p className="text-xs text-slate-500">
                                Catatan perjalanan verifikasi berkas oleh
                                petugas pelayanan resmi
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
            </div>
        </AppLayout>
    );
}
