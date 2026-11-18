import { CheckCircle2, FileEdit, FileUp, MapPin } from 'lucide-react';
import type { Service } from '@/types/models';

const eyebrowClass =
    'font-mono text-xs font-bold uppercase tracking-[0.2em] text-blue-600';

function pad(n: number) {
    return String(n).padStart(2, '0');
}

type Props = {
    service: Service;
};

export function ServiceDetailRequirements({ service }: Props) {
    const onlineUploads =
        service.requirements?.filter((r) => r.is_online_upload) ?? [];
    const physicalDocs =
        service.requirements?.filter((r) => r.is_physical_document) ?? [];
    const formFields = service.form_fields ?? [];

    return (
        <>
            {onlineUploads.length > 0 && (
                <section className="w-full bg-slate-50 px-6 py-16 lg:px-16 xl:px-24">
                    <div className="mx-auto w-full max-w-7xl">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <p className={eyebrowClass}>Syarat Unggah</p>
                                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                    Berkas yang Diunggah Secara Daring
                                </h2>
                                <p className="mt-2 max-w-2xl text-sm text-slate-600">
                                    Siapkan pindaian (scan) yang jelas dari
                                    dokumen asli berikut sebelum memulai
                                    pengisian formulir.
                                </p>
                            </div>
                            <p className="hidden shrink-0 font-mono text-sm font-bold tracking-widest text-blue-600 sm:block">
                                [ {pad(onlineUploads.length)} BERKAS UNGGAH ]
                            </p>
                        </div>

                        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
                            {onlineUploads.map((req, index) => (
                                <div
                                    key={req.id}
                                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] transition-all duration-200 hover:-translate-y-1 hover:border-blue-600/40"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="flex items-center gap-2 font-mono text-xs font-bold tracking-[0.2em] text-blue-700 uppercase">
                                                <FileUp className="h-4 w-4 text-blue-600" />
                                                Berkas {pad(index + 1)}
                                            </span>
                                            <span
                                                className={`font-mono text-[10px] font-bold tracking-wider uppercase ${
                                                    req.is_required
                                                        ? 'text-blue-600'
                                                        : 'text-slate-400'
                                                }`}
                                            >
                                                {req.is_required
                                                    ? '· Wajib'
                                                    : '· Opsional'}
                                            </span>
                                        </div>

                                        <h3 className="mt-3 text-base font-bold tracking-tight text-slate-900">
                                            {req.label}
                                        </h3>

                                        {req.description && (
                                            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                                {req.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="mt-5 border-t border-slate-100 pt-3 text-xs text-slate-400">
                                        <span className="font-mono text-[11px]">
                                            Format berkas:{' '}
                                            <strong className="text-slate-700">
                                                {req.allowed_file_types ||
                                                    'PDF, JPG, PNG'}
                                            </strong>{' '}
                                            · Ukuran maksimal{' '}
                                            <strong className="text-slate-700">
                                                {Math.round(
                                                    (req.max_file_size_kb ||
                                                        2048) / 1024,
                                                )}{' '}
                                                MB
                                            </strong>
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}
            {physicalDocs.length > 0 && (
                <section className="w-full bg-white px-6 py-16 lg:px-16 xl:px-24">
                    <div className="mx-auto w-full max-w-7xl">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <p className={eyebrowClass}>Syarat Fisik</p>
                                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                    Dokumen Fisik yang Wajib Dibawa ke Loket
                                </h2>
                                <p className="mt-2 max-w-2xl text-sm text-slate-600">
                                    Bawa dokumen fisik asli berikut saat Anda
                                    hadir ke loket pelayanan Polres Tulang
                                    Bawang Barat saat status pengajuan Anda
                                    telah{' '}
                                    <strong className="text-slate-900">
                                        Siap Diambil
                                    </strong>
                                    .
                                </p>
                            </div>
                            <p className="hidden shrink-0 font-mono text-sm font-bold tracking-widest text-blue-600 sm:block">
                                [ {pad(physicalDocs.length)} DOKUMEN FISIK ]
                            </p>
                        </div>

                        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {physicalDocs.map((req, index) => (
                                <div
                                    key={req.id}
                                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] transition-all duration-200 hover:-translate-y-1 hover:border-blue-600/40"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="font-mono text-xs font-bold tracking-[0.2em] text-blue-700 uppercase">
                                                Fisik {pad(index + 1)}
                                            </span>
                                            <CheckCircle2 className="h-4 w-4 text-blue-600" />
                                        </div>

                                        <h3 className="mt-3 text-base font-bold tracking-tight text-slate-900">
                                            {req.label}
                                        </h3>

                                        {req.description && (
                                            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                                {req.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="mt-5 border-t border-slate-200/60 pt-3 text-xs text-slate-400">
                                        <span className="font-mono text-[11px] text-slate-500">
                                            {req.is_required
                                                ? 'Wajib diperlihatkan dokumen asli'
                                                : 'Bila ada / jika dimiliki'}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}
            {formFields.length > 0 && (
                <section className="w-full bg-slate-50 px-6 py-16 lg:px-16 xl:px-24">
                    <div className="mx-auto w-full max-w-7xl">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <p className={eyebrowClass}>Ketentuan Isian</p>
                                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                    Data yang Perlu Diisi pada Formulir
                                </h2>
                                <p className="mt-2 max-w-2xl text-sm text-slate-600">
                                    Berikut rincian data dan keterangan yang
                                    wajib diisi oleh pemohon saat mengajukan
                                    permohonan secara daring.
                                </p>
                            </div>
                            <p className="hidden shrink-0 font-mono text-sm font-bold tracking-widest text-blue-600 sm:block">
                                [ {pad(formFields.length)} FIELD FORMULIR ]
                            </p>
                        </div>

                        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {formFields.map((field, index) => (
                                <div
                                    key={field.id}
                                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] transition-all duration-200 hover:-translate-y-1 hover:border-blue-600/40"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="flex items-center gap-1.5 font-mono text-xs font-bold tracking-[0.2em] text-blue-700 uppercase">
                                                <FileEdit className="h-3.5 w-3.5 text-blue-600" />
                                                Isian {pad(index + 1)}
                                            </span>
                                            <span
                                                className={`font-mono text-[10px] font-bold tracking-wider uppercase ${
                                                    field.is_required
                                                        ? 'text-blue-600'
                                                        : 'text-slate-400'
                                                }`}
                                            >
                                                {field.is_required
                                                    ? '· Wajib Diisi'
                                                    : '· Opsional'}
                                            </span>
                                        </div>

                                        <h3 className="mt-3 text-base font-bold tracking-tight text-slate-900">
                                            {field.label}
                                        </h3>

                                        {field.placeholder && (
                                            <p className="mt-1.5 text-xs text-slate-500">
                                                Contoh: {field.placeholder}
                                            </p>
                                        )}

                                        {Array.isArray(field.options) &&
                                            field.options.length > 0 && (
                                                <div className="mt-3">
                                                    <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                        Pilihan opsi:
                                                    </p>
                                                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                                                        {field.options.join(
                                                            ', ',
                                                        )}
                                                    </p>
                                                </div>
                                            )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}
            {service.pickup_instructions && (
                <section className="w-full bg-white px-6 py-16 lg:px-16 xl:px-24">
                    <div className="mx-auto w-full max-w-7xl">
                        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-9">
                            <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                                    <MapPin className="h-5 w-5" />
                                </span>
                                <div>
                                    <p className={eyebrowClass}>
                                        Loket Pelayanan
                                    </p>
                                    <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                                        Instruksi Pengambilan Surat Fisik
                                    </h2>
                                </div>
                            </div>
                            <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-base">
                                {service.pickup_instructions}
                            </p>
                        </div>
                    </div>
                </section>
            )}
        </>
    );
}
