import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    FileEdit,
    FileUp,
    MapPin,
    Shield,
} from 'lucide-react';
import { PublicFooter, PublicNav, PublicTopBar } from '@/components/layout';
import { Button } from '@/components/ui/button';
import type { Service } from '@/types/models';

type Props = {
    service: Service;
    services?: Pick<Service, 'id' | 'code' | 'name'>[];
    contact?: {
        address?: string;
        phone?: string;
        email?: string;
    };
};

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

const eyebrowClass =
    'font-mono text-xs font-bold uppercase tracking-[0.2em] text-blue-600';

const eyebrowOnBlue =
    'font-mono text-xs font-bold uppercase tracking-[0.2em] text-blue-100';

function pad(n: number) {
    return String(n).padStart(2, '0');
}

export default function ServiceDetail({ service, services, contact }: Props) {
    const { auth } = usePage().props;

    const onlineUploads =
        service.requirements?.filter((r) => r.is_online_upload) ?? [];
    const physicalDocs =
        service.requirements?.filter((r) => r.is_physical_document) ?? [];
    const formFields = service.form_fields ?? [];

    const applyUrl = auth?.user ? `/pengajuan/buat/${service.code}` : '/login';

    return (
        <div className="min-h-screen bg-white text-slate-900 antialiased">
            <Head
                title={`${service.name} — SIPESAT Polres Tulang Bawang Barat`}
            />

            <PublicTopBar />
            <PublicNav />

            {/* Hero & Ringkasan Layanan */}
            <section className="relative w-full overflow-hidden bg-blue-600 px-6 py-14 text-white sm:py-16 lg:px-16 xl:px-24">
                <div
                    aria-hidden
                    className="absolute inset-0"
                    style={{ backgroundImage: gridPattern }}
                />
                <div className="relative mx-auto w-full max-w-7xl">
                    <Link
                        href="/#layanan"
                        className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.15em] text-blue-200 uppercase transition-colors hover:text-white"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Kembali ke Layanan
                    </Link>

                    <p className={`${eyebrowOnBlue} mt-4`}>
                        Layanan {service.code.toUpperCase()}
                        {service.unit ? ` — ${service.unit}` : ''}
                    </p>

                    <h1 className="mt-2 max-w-4xl text-3xl font-extrabold tracking-tight sm:text-4xl xl:text-5xl">
                        {service.name}
                    </h1>

                    <p className="mt-3 max-w-3xl text-sm leading-relaxed text-blue-100 sm:text-base">
                        {service.description}
                    </p>

                    {service.source_reference && (
                        <div className="mt-4 inline-flex max-w-3xl items-start gap-2 rounded-lg border border-white/20 bg-blue-700/60 px-3.5 py-2 text-xs text-blue-100">
                            <span className="shrink-0 font-mono font-bold tracking-wider text-white uppercase">
                                Dasar Regulasi:
                            </span>
                            <span className="leading-relaxed">
                                {service.source_reference}
                            </span>
                        </div>
                    )}

                    <div className="mt-8 grid max-w-3xl grid-cols-3 gap-6 border-t border-white/20 pt-6 sm:gap-8">
                        <div>
                            <p className="font-mono text-[10px] font-bold tracking-widest text-blue-200 uppercase">
                                Estimasi Waktu
                            </p>
                            <p className="mt-1.5 text-sm font-semibold sm:text-base">
                                {service.estimated_duration || '1 hari kerja'}
                            </p>
                        </div>
                        <div>
                            <p className="font-mono text-[10px] font-bold tracking-widest text-blue-200 uppercase">
                                Biaya Layanan
                            </p>
                            <p className="mt-1.5 text-sm font-semibold sm:text-base">
                                {service.estimated_cost || 'Gratis'}
                            </p>
                        </div>
                        <div>
                            <p className="font-mono text-[10px] font-bold tracking-widest text-blue-200 uppercase">
                                Berkas Syarat
                            </p>
                            <p className="mt-1.5 text-sm font-semibold sm:text-base">
                                {onlineUploads.length} unggah ·{' '}
                                {physicalDocs.length} fisik
                            </p>
                        </div>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                        <Button
                            asChild
                            size="lg"
                            className="rounded-full bg-white px-8 text-sm font-semibold text-blue-700 shadow-[4px_4px_0_0_#1e3a8a] hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none"
                        >
                            <Link href={applyUrl}>Mulai Pengajuan</Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            size="lg"
                            className="rounded-full border border-white/40 bg-transparent px-8 text-sm font-semibold text-white hover:bg-white hover:text-blue-700"
                        >
                            <Link href="/layanan">Katalog Layanan Lain</Link>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Ketentuan 1: Berkas Diunggah Online (Daring) */}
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
                                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-blue-600/40 hover:shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]"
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

            {/* Ketentuan 2: Dokumen Fisik untuk Loket Pelayanan */}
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
                                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-blue-600/40 hover:bg-white hover:shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]"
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

            {/* Ketentuan 3: Data Formulir yang Perlu Disiapkan */}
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
                                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6"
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

                                    <div className="mt-5 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
                                        Tipe data:{' '}
                                        <strong className="font-mono text-slate-700 uppercase">
                                            {field.field_type}
                                        </strong>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Ketentuan 4: Petunjuk Pengambilan di Loket & Ketentuan Tambahan */}
            {(service.pickup_instructions || service.source_reference) && (
                <section className="w-full bg-white px-6 py-16 lg:px-16 xl:px-24">
                    <div className="mx-auto w-full max-w-7xl space-y-6">
                        {service.pickup_instructions && (
                            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-7 sm:p-9">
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
                        )}

                        {service.source_reference && (
                            <div className="rounded-2xl border border-slate-200 bg-white p-6">
                                <div className="flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-slate-500 uppercase">
                                    <Shield className="h-4 w-4 text-blue-600" />
                                    Dasar Ketentuan Layanan
                                </div>
                                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                                    {service.source_reference}
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* CTA Strip Akhir */}
            <section className="w-full bg-blue-700 px-6 py-14 lg:px-16 xl:px-24">
                <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                    <div className="max-w-xl">
                        <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                            Siap mengajukan {service.name}?
                        </h2>
                        <p className="mt-2 text-sm text-blue-100">
                            Lengkapi pindaian dokumen syarat, isi formulir
                            secara daring, dan hadir ke loket Polres saat status
                            telah siap diambil.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            asChild
                            size="lg"
                            className="rounded-full bg-white px-8 text-sm font-semibold text-blue-700 shadow-[4px_4px_0_0_rgba(15,23,42,0.3)] hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none"
                        >
                            <Link href={applyUrl}>Mulai Pengajuan</Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            size="lg"
                            className="rounded-full border border-white/40 bg-transparent px-8 text-sm font-semibold text-white hover:bg-white hover:text-blue-700"
                        >
                            <Link href="/#layanan">Pilih Layanan Lain</Link>
                        </Button>
                    </div>
                </div>
            </section>

            <PublicFooter
                variant="full"
                services={services}
                contact={contact}
            />
        </div>
    );
}
