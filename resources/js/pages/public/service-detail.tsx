import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Clock, FileUp, MapPin } from 'lucide-react';
import { PublicFooter, PublicNav, PublicTopBar } from '@/components/layout';
import { Button } from '@/components/ui/button';
import type { Service } from '@/types/models';

type Props = {
    service: Service;
};

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

function pad(n: number) {
    return String(n).padStart(2, '0');
}

const serviceUnitMap: Record<string, string> = {
    skck: 'Satintelkam',
    sktlk: 'SPKT',
    sik: 'Satintelkam',
    skbn: 'Dokkes & Satresnarkoba',
    sp2k: 'Satlantas',
};

export default function ServiceDetail({ service }: Props) {
    const { auth } = usePage().props;

    const onlineUploads =
        service.requirements?.filter((r) => r.is_online_upload) ?? [];
    const physicalDocs =
        service.requirements?.filter((r) => r.is_physical_document) ?? [];

    return (
        <div className="min-h-screen bg-white text-slate-900 antialiased">
            <Head
                title={`${service.name} — SIPESAT Polres Tulang Bawang Barat`}
            />

            <PublicTopBar />
            <PublicNav />

            {/* Hero */}
            <section className="relative w-full overflow-hidden bg-blue-600 px-6 py-14 text-white sm:py-16 lg:px-16 xl:px-24">
                <div
                    aria-hidden
                    className="absolute inset-0"
                    style={{ backgroundImage: gridPattern }}
                />
                <div className="relative mx-auto w-full max-w-7xl">
                    <Link
                        href="/layanan"
                        className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.15em] text-blue-200 uppercase transition-colors hover:text-white"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Katalog Layanan
                    </Link>
                    <p className="mt-4 font-mono text-xs font-bold tracking-[0.2em] text-blue-100 uppercase">
                        Layanan {service.code.toUpperCase()} —{' '}
                        {serviceUnitMap[service.code] || 'Pelayanan Terpadu'}
                    </p>
                    <h1 className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl xl:text-5xl">
                        {service.name}
                    </h1>
                    <p className="mt-3 max-w-3xl text-sm leading-relaxed text-blue-100 sm:text-base">
                        {service.description}
                    </p>

                    <div className="mt-8 grid max-w-3xl grid-cols-3 gap-6 border-t border-white/20 pt-6 sm:gap-8">
                        <div>
                            <p className="font-mono text-[10px] font-bold tracking-widest text-blue-200 uppercase">
                                Estimasi
                            </p>
                            <p className="mt-1.5 text-sm font-semibold">
                                {service.estimated_duration || '1 hari kerja'}
                            </p>
                        </div>
                        <div>
                            <p className="font-mono text-[10px] font-bold tracking-widest text-blue-200 uppercase">
                                Biaya
                            </p>
                            <p className="mt-1.5 text-sm font-semibold">
                                {service.estimated_cost || 'Gratis'}
                            </p>
                        </div>
                        <div>
                            <p className="font-mono text-[10px] font-bold tracking-widest text-blue-200 uppercase">
                                Berkas
                            </p>
                            <p className="mt-1.5 text-sm font-semibold">
                                {onlineUploads.length} unggah ·{' '}
                                {physicalDocs.length} fisik
                            </p>
                        </div>
                    </div>

                    <div className="mt-8">
                        <Button
                            asChild
                            size="lg"
                            className="rounded-full bg-white px-8 text-sm font-semibold text-blue-700 shadow-[4px_4px_0_0_#1e3a8a] hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none"
                        >
                            <Link
                                href={
                                    auth?.user
                                        ? `/pengajuan/buat/${service.code}`
                                        : '/login'
                                }
                            >
                                Mulai Pengajuan
                            </Link>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Konten syarat */}
            <main className="w-full bg-slate-50 px-6 py-16 lg:px-16 xl:px-24">
                <div className="mx-auto grid w-full max-w-7xl gap-8 lg:grid-cols-[1.6fr_1fr]">
                    <div className="space-y-5">
                        {onlineUploads.length > 0 && (
                            <div className="rounded-2xl border border-slate-200 bg-white p-7">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                    <div className="flex items-center gap-2.5">
                                        <FileUp className="h-4 w-4 text-blue-600" />
                                        <h2 className="text-base font-bold tracking-tight">
                                            Berkas Diunggah Online
                                        </h2>
                                    </div>
                                    <span className="font-mono text-xs text-slate-400">
                                        {pad(onlineUploads.length)} ITEM
                                    </span>
                                </div>
                                <p className="mt-3 text-xs text-slate-500">
                                    Siapkan pindaian (scan) yang jelas dari
                                    berkas asli sebelum mengisi formulir.
                                </p>
                                <ol className="mt-4 space-y-2.5">
                                    {onlineUploads.map((req, index) => (
                                        <li
                                            key={req.id}
                                            className="flex items-start gap-4 rounded-xl border border-slate-100 bg-white p-4"
                                        >
                                            <span className="font-mono text-xs font-bold text-blue-600">
                                                {pad(index + 1)}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-slate-900">
                                                    {req.label}
                                                    {req.is_required && (
                                                        <span className="font-mono text-[10px] font-bold text-blue-600 uppercase">
                                                            {' '}
                                                            · wajib
                                                        </span>
                                                    )}
                                                </p>
                                                {req.description && (
                                                    <p className="mt-0.5 text-xs text-slate-500">
                                                        {req.description}
                                                    </p>
                                                )}
                                                <p className="mt-1 font-mono text-[11px] text-slate-400">
                                                    {req.allowed_file_types ||
                                                        'PDF/JPG/PNG'}{' '}
                                                    · maks{' '}
                                                    {Math.round(
                                                        (req.max_file_size_kb ||
                                                            2048) / 1024,
                                                    )}{' '}
                                                    MB
                                                </p>
                                            </div>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        )}

                        {physicalDocs.length > 0 && (
                            <div className="rounded-2xl border border-slate-200 bg-white p-7">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                    <div className="flex items-center gap-2.5">
                                        <CheckCircle2 className="h-4 w-4 text-blue-600" />
                                        <h2 className="text-base font-bold tracking-tight">
                                            Dokumen Fisik untuk Loket
                                        </h2>
                                    </div>
                                    <span className="font-mono text-xs text-slate-400">
                                        {pad(physicalDocs.length)} ITEM
                                    </span>
                                </div>
                                <p className="mt-3 text-xs text-slate-500">
                                    Wajib dibawa asli ke loket Polres saat
                                    status pengajuan{' '}
                                    <span className="font-semibold text-slate-900">
                                        Siap Diambil
                                    </span>
                                    .
                                </p>
                                <ol className="mt-4 space-y-2.5">
                                    {physicalDocs.map((req, index) => (
                                        <li
                                            key={req.id}
                                            className="flex items-start gap-4 rounded-xl border border-slate-100 bg-white p-4"
                                        >
                                            <span className="font-mono text-xs font-bold text-blue-600">
                                                {pad(index + 1)}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-slate-900">
                                                    {req.label}
                                                    {!req.is_required && (
                                                        <span className="font-mono text-[10px] font-bold text-slate-400 uppercase">
                                                            {' '}
                                                            · bila ada
                                                        </span>
                                                    )}
                                                </p>
                                                {req.description && (
                                                    <p className="mt-0.5 text-xs text-slate-500">
                                                        {req.description}
                                                    </p>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        )}

                        {service.pickup_instructions && (
                            <div className="rounded-2xl border border-slate-200 bg-white p-7">
                                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                                    <MapPin className="h-4 w-4 text-blue-600" />
                                    <h2 className="text-base font-bold tracking-tight">
                                        Instruksi Loket Pelayanan Polres
                                    </h2>
                                </div>
                                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                                    {service.pickup_instructions}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Sidebar CTA */}
                    <aside className="lg:sticky lg:top-28 lg:self-start">
                        <div className="rounded-2xl bg-slate-950 p-7 text-white">
                            <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-slate-400 uppercase">
                                Status Syarat
                            </p>
                            <p className="mt-2 text-xl font-extrabold tracking-tight">
                                Lengkap & siap diajukan
                            </p>
                            <p className="mt-2 text-xs leading-relaxed text-slate-400">
                                Pastikan data NIK pada profil Anda telah
                                dilengkapi sebelum mengisi permohonan daring.
                            </p>

                            <div className="mt-6 space-y-3 text-sm">
                                {[
                                    {
                                        label: 'Estimasi',
                                        value:
                                            service.estimated_duration ||
                                            '1 hari kerja',
                                    },
                                    {
                                        label: 'Biaya',
                                        value:
                                            service.estimated_cost || 'Gratis',
                                    },
                                    {
                                        label: 'Berkas',
                                        value: `${onlineUploads.length} unggah · ${physicalDocs.length} fisik`,
                                    },
                                ].map((row) => (
                                    <div
                                        key={row.label}
                                        className="flex items-center justify-between gap-4 border-b border-white/10 pb-3 last:border-none"
                                    >
                                        <span className="font-mono text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                                            {row.label}
                                        </span>
                                        <span className="text-right font-semibold">
                                            {row.value}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <Button
                                asChild
                                size="lg"
                                className="mt-6 w-full rounded-full bg-white text-sm font-semibold text-blue-700 shadow-[4px_4px_0_0_#1d4ed8] hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none"
                            >
                                <Link
                                    href={
                                        auth?.user
                                            ? `/pengajuan/buat/${service.code}`
                                            : '/login'
                                    }
                                    className="gap-2"
                                >
                                    <Clock className="h-4 w-4" />
                                    Mulai Pengajuan
                                </Link>
                            </Button>
                        </div>

                        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-7">
                            <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-blue-600 uppercase">
                                Setelah Mengajukan
                            </p>
                            <ol className="mt-4 space-y-3">
                                {[
                                    'Isi formulir & unggah berkas pindaian.',
                                    'Petugas memverifikasi kelengkapan 1 hari kerja.',
                                    'Datang ke loket saat status Siap Diambil.',
                                ].map((text, index) => (
                                    <li
                                        key={text}
                                        className="flex items-start gap-3 text-sm text-slate-600"
                                    >
                                        <span className="font-mono text-xs font-bold text-blue-600">
                                            {pad(index + 1)}
                                        </span>
                                        {text}
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </aside>
                </div>
            </main>

            <PublicFooter variant="compact" />
        </div>
    );
}
