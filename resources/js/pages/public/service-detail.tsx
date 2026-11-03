import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Clock, FileUp, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Service } from '@/types/models';

type Props = {
    service: Service;
};

export default function ServiceDetail({ service }: Props) {
    const { auth, name } = usePage().props;

    const onlineUploads =
        service.requirements?.filter((r) => r.is_online_upload) ?? [];
    const physicalDocs =
        service.requirements?.filter((r) => r.is_physical_document) ?? [];

    const userDashboardRoute =
        auth?.user?.role === 'admin'
            ? '/admin/dashboard'
            : auth?.user?.role === 'petugas'
              ? '/petugas/dashboard'
              : '/dashboard';

    return (
        <div className="min-h-screen bg-white text-gray-900 antialiased">
            <Head
                title={`${service.name} - SIPESAT Polres Tulang Bawang Barat`}
            />

            {/* Navbar */}
            <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur-xs">
                <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6 sm:px-8 lg:px-12 xl:px-16">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                            <img
                                src="/logo-polda-lampung.png"
                                alt="Lambang Polda Lampung"
                                className="h-10 w-auto object-contain"
                            />
                            <img
                                src="/logo-polri.svg"
                                alt="Lambang Polri"
                                className="h-10 w-10 object-contain"
                            />
                        </div>
                        <div className="flex flex-col border-l border-slate-200 pl-3">
                            <span className="text-sm leading-none font-extrabold tracking-tight text-slate-900">
                                {name || 'SIPESAT'}
                            </span>
                            <span className="mt-0.5 text-[10px] font-bold text-blue-700 uppercase">
                                Polres Tulang Bawang Barat
                            </span>
                        </div>
                    </Link>

                    <nav className="hidden items-center gap-6 text-sm font-medium text-gray-600 md:flex">
                        <Link
                            href="/"
                            className="transition hover:text-blue-700"
                        >
                            Beranda
                        </Link>
                        <Link
                            href="/layanan"
                            className="font-semibold text-blue-700"
                        >
                            Katalog Layanan
                        </Link>
                    </nav>

                    <div>
                        {auth?.user ? (
                            <Button
                                asChild
                                size="sm"
                                className="bg-blue-700 text-white hover:bg-blue-800"
                            >
                                <Link href={userDashboardRoute}>
                                    Buka Dashboard
                                </Link>
                            </Button>
                        ) : (
                            <Button
                                asChild
                                size="sm"
                                className="bg-blue-700 text-white hover:bg-blue-800"
                            >
                                <Link href="/login">Masuk Layanan</Link>
                            </Button>
                        )}
                    </div>
                </div>
            </header>

            {/* Header Breadcrumb Banner */}
            <div className="border-b border-slate-200 bg-slate-50/70 py-10">
                <div className="mx-auto w-full max-w-7xl px-6 sm:px-8 lg:px-12 xl:px-16">
                    <Link
                        href="/layanan"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-700"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Kembali ke Katalog Layanan</span>
                    </Link>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                            {service.name}
                        </h1>
                        <Badge
                            variant="outline"
                            className="rounded-md border-blue-200 bg-blue-50 font-mono text-xs font-bold text-blue-700"
                        >
                            {service.code.toUpperCase()}
                        </Badge>
                    </div>

                    <p className="mt-2 max-w-3xl text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {service.description}
                    </p>

                    {(service.estimated_duration || service.estimated_cost) && (
                        <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600">
                            {service.estimated_duration && (
                                <span className="flex items-center gap-1">
                                    <Clock className="h-3.5 w-3.5 text-blue-700" />
                                    <span>
                                        Estimasi Durasi:{' '}
                                        <strong className="text-slate-900">
                                            {service.estimated_duration}
                                        </strong>
                                    </span>
                                </span>
                            )}
                            {service.estimated_cost && (
                                <span>
                                    Biaya:{' '}
                                    <strong className="font-bold text-blue-700">
                                        {service.estimated_cost}
                                    </strong>
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Main Content */}
            <main className="mx-auto w-full max-w-7xl space-y-6 px-6 py-10 sm:px-8 lg:px-12 xl:px-16">
                {/* Online Upload Requirements */}
                {onlineUploads.length > 0 && (
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs">
                        <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                            <FileUp className="h-4 w-4 text-blue-700" />
                            <h2 className="text-sm font-bold text-gray-900">
                                Berkas yang Diunggah Secara Online
                            </h2>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                            Harap siapkan pindaian (scan) jelas berkas asli
                            sebelum mengisi formulir:
                        </p>

                        <ul className="mt-4 space-y-3">
                            {onlineUploads.map((req) => (
                                <li
                                    key={req.id}
                                    className="flex items-start gap-2.5 rounded-lg border border-gray-100 bg-gray-50/50 p-3.5 text-xs text-gray-700"
                                >
                                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700" />
                                    <div>
                                        <div className="flex items-center gap-1.5 font-semibold text-gray-900">
                                            <span>{req.label}</span>
                                            {req.is_required && (
                                                <span className="text-red-600">
                                                    * (Wajib)
                                                </span>
                                            )}
                                        </div>
                                        {req.description && (
                                            <p className="mt-0.5 text-gray-500">
                                                {req.description}
                                            </p>
                                        )}
                                        <p className="mt-1 text-[11px] text-gray-400">
                                            Format:{' '}
                                            {req.allowed_file_types ||
                                                'PDF, JPG, PNG'}{' '}
                                            • Maks{' '}
                                            {Math.round(
                                                (req.max_file_size_kb || 2048) /
                                                    1024,
                                            )}{' '}
                                            MB
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Physical Documents Requirements */}
                {physicalDocs.length > 0 && (
                    <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-6 shadow-xs">
                        <div className="flex items-center gap-2 border-b border-blue-100 pb-3">
                            <CheckCircle2 className="h-4 w-4 text-blue-700" />
                            <h2 className="text-sm font-bold text-blue-950">
                                Dokumen Fisik Wajib Dibawa Saat Pengambilan
                            </h2>
                        </div>
                        <p className="mt-1 text-xs text-blue-800">
                            Wajib membawa dokumen fisik asli berikut ke loket
                            Polres saat status permohonan telah{' '}
                            <strong>Siap Diambil</strong>:
                        </p>

                        <ul className="mt-4 space-y-2.5">
                            {physicalDocs.map((req) => (
                                <li
                                    key={req.id}
                                    className="flex items-start gap-2 rounded-md border border-blue-100 bg-white p-3 text-xs text-gray-800"
                                >
                                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700" />
                                    <div>
                                        <span className="font-semibold text-gray-900">
                                            {req.label}
                                        </span>
                                        {req.description && (
                                            <p className="mt-0.5 text-gray-500">
                                                {req.description}
                                            </p>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Pickup Instructions */}
                {service.pickup_instructions && (
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs">
                        <div className="flex items-start gap-2.5">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                            <div>
                                <h3 className="text-xs font-bold tracking-wide text-gray-900 uppercase">
                                    Instruksi Loket Pelayanan Polres
                                </h3>
                                <p className="mt-1 text-xs leading-relaxed text-gray-600">
                                    {service.pickup_instructions}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Action CTA */}
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:p-8">
                    <div>
                        <h3 className="text-base font-bold text-slate-900">
                            Siap Mengajukan Surat Ini?
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                            Pastikan data NIK pada profil Anda telah dilengkapi
                            sebelum mengisi permohonan daring.
                        </p>
                    </div>
                    <Button
                        asChild
                        size="lg"
                        className="rounded-full bg-blue-700 px-8 py-3 text-sm font-bold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-800 active:scale-95"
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
            </main>

            {/* Footer */}
            <footer className="border-t border-gray-100 bg-white py-8 text-center text-xs text-gray-400">
                &copy; {new Date().getFullYear()} SIPESAT — Polres Tulang Bawang
                Barat. Pelayanan Presisi.
            </footer>
        </div>
    );
}
