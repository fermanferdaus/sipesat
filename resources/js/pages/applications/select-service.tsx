import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowRight,
    CheckCircle2,
    FileText,
    FileUp,
    MapPin,
    Search,
} from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { Service } from '@/types/models';

type Props = {
    services: Service[];
};

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

export default function SelectService({ services }: Props) {
    const { auth, flash } = usePage().props;
    const [search, setSearch] = useState('');
    const [selectedService, setSelectedService] = useState<Service | null>(
        null,
    );

    const isProfileComplete = auth?.user?.has_complete_profile ?? false;

    const filteredServices = services.filter((s) => {
        const query = search.toLowerCase();
        return (
            s.name.toLowerCase().includes(query) ||
            s.code.toLowerCase().includes(query) ||
            (s.unit && s.unit.toLowerCase().includes(query)) ||
            (s.description && s.description.toLowerCase().includes(query))
        );
    });

    const onlineUploads =
        selectedService?.requirements?.filter((r) => r.is_online_upload) ?? [];
    const physicalDocs =
        selectedService?.requirements?.filter((r) => r.is_physical_document) ??
        [];

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Buat Pengajuan', href: '/pengajuan/buat' },
            ]}
        >
            <Head title="Buat Pengajuan Permohonan Surat — SIPESAT" />

            <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
                {/* Hero Blue Banner */}
                <div className="relative overflow-hidden rounded-2xl bg-blue-600 p-6 text-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                    <div
                        aria-hidden
                        className="absolute inset-0"
                        style={{ backgroundImage: gridPattern }}
                    />
                    <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="font-mono text-xs font-bold tracking-[0.2em] text-blue-200 uppercase">
                                Layanan Permohonan Surat
                            </p>
                            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                                Buat Pengajuan Surat Baru
                            </h1>
                            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-blue-100 sm:text-sm">
                                Pilih jenis surat kepolisian di bawah ini,
                                periksa ketentuan persyaratan berkas secara
                                lengkap, lalu buka formulir permohonan resmi
                                secara daring.
                            </p>
                        </div>
                        <div className="shrink-0 font-mono text-xs font-bold text-blue-200">
                            [ {services.length} LAYANAN TERSEDIA ]
                        </div>
                    </div>
                </div>

                {/* Flash Alert */}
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

                {/* Status Kesiapan Pemohon */}
                {isProfileComplete ? (
                    <div className="flex flex-col justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs sm:flex-row sm:items-center">
                        <span className="font-medium text-blue-900">
                            Profil pemohon telah terverifikasi (NIK terdaftar).
                            Anda dapat langsung memilih jenis surat dan mengisi
                            formulir pengajuan secara online.
                        </span>
                        <span className="shrink-0 font-mono text-[11px] font-bold tracking-wider text-blue-700 uppercase">
                            [ STATUS: SIAP MENGAJUKAN ]
                        </span>
                    </div>
                ) : (
                    <div className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-amber-600 bg-amber-50/80 p-5 shadow-[8px_8px_0_0_rgba(217,119,6,0.12)] sm:flex-row sm:items-center">
                        <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                                <AlertCircle className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="font-mono text-[11px] font-bold tracking-wider text-amber-900 uppercase">
                                    Profil Belum Lengkap
                                </p>
                                <p className="mt-0.5 text-xs font-medium text-slate-800">
                                    Sebelum dapat mengajukan surat, Anda wajib
                                    melengkapi data identitas & NIK 16 digit
                                    terlebih dahulu.
                                </p>
                            </div>
                        </div>
                        <Button
                            asChild
                            size="sm"
                            className="shrink-0 rounded-full bg-blue-600 px-5 text-xs font-semibold text-white shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                        >
                            <Link href="/profil" className="gap-2">
                                <span>Lengkapi Profil Sekarang</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </Button>
                    </div>
                )}

                {/* Search / Filter Bar */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                    <div className="relative">
                        <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <Input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari berdasarkan nama surat, kode (SKCK, SKTLK), atau satuan pelaksana..."
                            className="h-11 rounded-xl border-slate-200 pl-10 text-xs sm:text-sm"
                        />
                    </div>
                </div>

                {/* Grid Kartu Pengajuan Surat */}
                {filteredServices.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                        <FileText className="mx-auto h-10 w-10 text-slate-300" />
                        <h3 className="mt-3 text-sm font-bold text-slate-900">
                            Layanan tidak ditemukan
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                            Coba ubah kata kunci pencarian Anda.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        {filteredServices.map((service) => {
                            const onlineList =
                                service.requirements?.filter(
                                    (r) => r.is_online_upload,
                                ) ?? [];
                            const physicalList =
                                service.requirements?.filter(
                                    (r) => r.is_physical_document,
                                ) ?? [];

                            return (
                                <div
                                    key={service.id}
                                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-600/60"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="font-mono text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                                                {service.unit
                                                    ? `${service.unit} POLRES TUBABA`
                                                    : 'POLRES TUBABA'}
                                            </span>
                                            <span className="font-mono text-xs font-extrabold tracking-wider text-blue-700 uppercase">
                                                [ {service.code} ]
                                            </span>
                                        </div>

                                        <h2 className="mt-2 text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                                            {service.name}
                                        </h2>

                                        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                                            {service.description}
                                        </p>

                                        {/* Spesifikasi Teknis */}
                                        <div className="mt-4 grid grid-cols-3 divide-x divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/70 py-3 text-center">
                                            <div className="px-2">
                                                <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                    Biaya Resmi
                                                </p>
                                                <p className="mt-0.5 truncate text-xs font-bold text-blue-700">
                                                    {service.estimated_cost?.includes(
                                                        '30.000',
                                                    )
                                                        ? 'Rp 30.000'
                                                        : service.estimated_cost ||
                                                          'Gratis'}
                                                </p>
                                            </div>
                                            <div className="px-2">
                                                <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                    Proses Loket
                                                </p>
                                                <p className="mt-0.5 truncate text-xs font-bold text-slate-800">
                                                    {service.estimated_duration
                                                        ? service.estimated_duration
                                                              .split('(')[0]
                                                              .trim()
                                                        : '1 Hari'}
                                                </p>
                                            </div>
                                            <div className="px-2">
                                                <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                    Syarat Berkas
                                                </p>
                                                <p className="mt-0.5 truncate text-xs font-bold text-slate-800">
                                                    {onlineList.length} Unggah ·{' '}
                                                    {physicalList.length} Fisik
                                                </p>
                                            </div>
                                        </div>

                                        {/* Preview Berkas Digital */}
                                        {onlineList.length > 0 && (
                                            <div className="mt-3.5 rounded-lg border border-slate-100 bg-slate-50/50 p-2.5 text-[11px] leading-relaxed text-slate-600">
                                                <span className="font-semibold text-slate-800">
                                                    Unggahan wajib:{' '}
                                                </span>
                                                {onlineList
                                                    .slice(0, 2)
                                                    .map((r) => r.label)
                                                    .join(', ')}
                                                {onlineList.length > 2
                                                    ? `, dan ${onlineList.length - 2} dokumen lainnya.`
                                                    : '.'}
                                            </div>
                                        )}
                                    </div>

                                    {/* Action Footer */}
                                    <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                setSelectedService(service)
                                            }
                                            className="rounded-full border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                        >
                                            Ketentuan Syarat
                                        </Button>

                                        {isProfileComplete ? (
                                            <Button
                                                asChild
                                                size="sm"
                                                className="rounded-full bg-blue-600 px-5 text-xs font-bold text-white shadow-[3px_3px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                                            >
                                                <Link
                                                    href={`/pengajuan/buat/${service.code}`}
                                                >
                                                    Ajukan Surat Ini
                                                </Link>
                                            </Button>
                                        ) : (
                                            <Button
                                                asChild
                                                size="sm"
                                                className="rounded-full bg-amber-600 px-4 text-xs font-bold text-white shadow-[3px_3px_0_0_#92400e] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-amber-700 hover:shadow-none"
                                            >
                                                <Link href="/profil">
                                                    Lengkapi Profil Dulu
                                                </Link>
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Panduan Alur 3 Langkah */}
                <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.08)] sm:p-7">
                    <p className="font-mono text-xs font-bold tracking-wider text-blue-900 uppercase">
                        Tahapan Prosedur Pengajuan Surat di SIPESAT
                    </p>
                    <div className="mt-4 grid grid-cols-1 gap-4 text-xs text-slate-700 sm:grid-cols-3">
                        <div className="rounded-xl border border-blue-100 bg-white p-4">
                            <span className="font-mono text-[11px] font-bold text-blue-700">
                                01. ISI FORMULIR RESMI
                            </span>
                            <p className="mt-1.5 leading-relaxed text-slate-600">
                                Pilih surat yang sesuai dan lengkapi rincian
                                permohonan melalui formulir digital SIPESAT.
                            </p>
                        </div>
                        <div className="rounded-xl border border-blue-100 bg-white p-4">
                            <span className="font-mono text-[11px] font-bold text-blue-700">
                                02. UNGGAH BERKAS DIGITAL
                            </span>
                            <p className="mt-1.5 leading-relaxed text-slate-600">
                                Lampirkan scan dokumen identitas asli (KTP, KK,
                                rekomendasi) berformat PDF/JPG dengan jelas.
                            </p>
                        </div>
                        <div className="rounded-xl border border-blue-100 bg-white p-4">
                            <span className="font-mono text-[11px] font-bold text-blue-700">
                                03. VERIFIKASI & PENGAMBILAN
                            </span>
                            <p className="mt-1.5 leading-relaxed text-slate-600">
                                Petugas loket memeriksa berkas Anda. Saat status
                                Siap Diambil, datang ke loket fisik Polres
                                Tubaba.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Dialog Ketentuan Syarat Lengkap */}
            <Dialog
                open={selectedService !== null}
                onOpenChange={(open) => {
                    if (!open) setSelectedService(null);
                }}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    {selectedService && (
                        <>
                            <DialogHeader>
                                <div className="flex items-center justify-between">
                                    <span className="font-mono text-xs font-bold tracking-wider text-blue-700 uppercase">
                                        [ {selectedService.code} ]
                                    </span>
                                    <span className="font-mono text-[11px] font-semibold text-slate-500 uppercase">
                                        {selectedService.unit} POLRES TUBABA
                                    </span>
                                </div>
                                <DialogTitle className="text-lg font-extrabold text-slate-900 sm:text-xl">
                                    Ketentuan & Syarat: {selectedService.name}
                                </DialogTitle>
                                <DialogDescription className="text-xs text-slate-500">
                                    Pastikan seluruh persyaratan berkas digital
                                    dan dokumen fisik telah Anda persiapkan
                                    sebelum mengisi formulir.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-5 py-2 text-xs">
                                {/* Ringkasan Durasi & Biaya */}
                                <div className="grid grid-cols-2 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                                    <div>
                                        <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                            Biaya Layanan
                                        </p>
                                        <p className="mt-0.5 font-bold text-blue-700">
                                            {selectedService.estimated_cost ||
                                                'Gratis'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                            Estimasi Proses
                                        </p>
                                        <p className="mt-0.5 font-bold text-slate-800">
                                            {selectedService.estimated_duration ||
                                                '1 Hari Kerja'}
                                        </p>
                                    </div>
                                </div>

                                {/* Bagian 1: Berkas Unggah Online */}
                                <div>
                                    <div className="flex items-center gap-1.5 font-bold text-slate-900">
                                        <FileUp className="h-4 w-4 text-blue-700" />
                                        <span>
                                            Berkas Persyaratan Unggah Online (
                                            {onlineUploads.length} dokumen)
                                        </span>
                                    </div>
                                    <p className="mt-0.5 text-[11px] text-slate-500">
                                        Berkas wajib diunggah saat mengisi
                                        formulir permohonan secara digital:
                                    </p>

                                    {onlineUploads.length === 0 ? (
                                        <p className="mt-2 text-slate-500 italic">
                                            Tidak ada berkas unggahan online
                                            yang dipersyaratkan.
                                        </p>
                                    ) : (
                                        <div className="mt-2 space-y-2">
                                            {onlineUploads.map((req) => (
                                                <div
                                                    key={req.id}
                                                    className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"
                                                >
                                                    <div className="flex flex-wrap items-baseline justify-between gap-1">
                                                        <span className="font-bold text-slate-900">
                                                            {req.label}
                                                        </span>
                                                        <span className="font-mono text-[10px] font-semibold text-slate-500">
                                                            Maks{' '}
                                                            {Math.round(
                                                                (req.max_file_size_kb ||
                                                                    5120) /
                                                                    1024,
                                                            )}{' '}
                                                            MB •{' '}
                                                            {req.allowed_file_types ||
                                                                'pdf,jpg,png'}
                                                        </span>
                                                    </div>
                                                    {req.description && (
                                                        <p className="mt-1 text-[11px] text-slate-600">
                                                            {req.description}
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Bagian 2: Dokumen Fisik Wajib Dibawa */}
                                {physicalDocs.length > 0 && (
                                    <div>
                                        <div className="flex items-center gap-1.5 font-bold text-slate-900">
                                            <CheckCircle2 className="h-4 w-4 text-blue-700" />
                                            <span>
                                                Dokumen Fisik Wajib Dibawa ke
                                                Loket Polres
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-[11px] text-slate-500">
                                            Tunjukkan dokumen fisik asli ini ke
                                            petugas loket saat mengambil surat:
                                        </p>

                                        <ul className="mt-2 space-y-1.5">
                                            {physicalDocs.map((req) => (
                                                <li
                                                    key={req.id}
                                                    className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/50 p-2.5"
                                                >
                                                    <span className="font-mono font-bold text-blue-700">
                                                        •
                                                    </span>
                                                    <div>
                                                        <p className="font-semibold text-slate-900">
                                                            {req.label}
                                                        </p>
                                                        {req.description && (
                                                            <p className="mt-0.5 text-[11px] text-slate-600">
                                                                {
                                                                    req.description
                                                                }
                                                            </p>
                                                        )}
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Bagian 3: Petunjuk Pengambilan */}
                                {selectedService.pickup_instructions && (
                                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                                        <div className="flex items-center gap-1.5 font-bold text-slate-900">
                                            <MapPin className="h-4 w-4 text-blue-700" />
                                            <span>
                                                Lokasi & Petunjuk Pengambilan
                                            </span>
                                        </div>
                                        <p className="mt-1 leading-relaxed text-slate-700">
                                            {
                                                selectedService.pickup_instructions
                                            }
                                        </p>
                                    </div>
                                )}
                            </div>

                            <DialogFooter className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:justify-between">
                                <DialogClose asChild>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="rounded-full border-slate-200 text-xs font-semibold"
                                    >
                                        Tutup
                                    </Button>
                                </DialogClose>

                                {isProfileComplete ? (
                                    <Button
                                        asChild
                                        className="rounded-full bg-blue-600 px-6 text-xs font-bold text-white shadow-[3px_3px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                                    >
                                        <Link
                                            href={`/pengajuan/buat/${selectedService.code}`}
                                        >
                                            Lanjut Isi Formulir
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button
                                        asChild
                                        className="rounded-full bg-amber-600 px-5 text-xs font-bold text-white shadow-[3px_3px_0_0_#92400e] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-amber-700 hover:shadow-none"
                                    >
                                        <Link href="/profil">
                                            Lengkapi Profil Dulu
                                        </Link>
                                    </Button>
                                )}
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
