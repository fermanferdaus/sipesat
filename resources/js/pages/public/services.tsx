import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Service } from '@/types/models';

type Props = {
    services: (Pick<
        Service,
        | 'id'
        | 'code'
        | 'name'
        | 'description'
        | 'estimated_duration'
        | 'estimated_cost'
    > & {
        requirements?: {
            label: string;
            requirement_type: string;
        }[];
    })[];
};

export default function Services({ services }: Props) {
    const { auth, name } = usePage().props;

    const userDashboardRoute =
        auth?.user?.role === 'admin'
            ? '/admin/dashboard'
            : auth?.user?.role === 'petugas'
              ? '/petugas/dashboard'
              : '/dashboard';

    return (
        <div className="min-h-screen bg-white text-gray-900 antialiased">
            <Head title="Katalog Layanan Surat - SIPESAT Polres Tulang Bawang Barat" />

            {/* Navbar */}
            <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur-xs">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                            <img
                                src="/logo-polda-lampung.png"
                                alt="Lambang Polda Lampung"
                                className="h-9 w-auto object-contain"
                            />
                            <img
                                src="/logo-polri.svg"
                                alt="Lambang Polri"
                                className="h-9 w-9 object-contain"
                            />
                        </div>
                        <div className="flex flex-col border-l border-slate-200 pl-2.5">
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

            {/* Catalog Header */}
            <div className="border-b border-slate-200 bg-slate-50/70 py-12">
                <div className="mx-auto w-full max-w-7xl px-6 sm:px-8 lg:px-12 xl:px-16">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-700"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Kembali ke Beranda Utama</span>
                    </Link>
                    <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                        Katalog Layanan Administrasi Surat
                    </h1>
                    <p className="mt-2 text-xs text-slate-600 sm:text-sm">
                        Pilih jenis surat yang ingin diajukan, periksa
                        persyaratan berkas, dan ajukan permohonan secara online.
                    </p>
                </div>
            </div>

            {/* Service Items */}
            <main className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12 xl:px-16">
                {services.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-xs">
                        Belum ada layanan aktif yang dapat ditampilkan.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {services.map((service) => (
                            <div
                                key={service.id}
                                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-300 hover:border-blue-400 hover:shadow-md sm:p-7"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                                        <div className="flex items-center gap-2">
                                            <Badge
                                                variant="outline"
                                                className="rounded-md border-blue-200 bg-blue-50 font-mono text-xs font-bold text-blue-700"
                                            >
                                                {service.code.toUpperCase()}
                                            </Badge>
                                        </div>
                                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-600">
                                            Pelayanan Presisi
                                        </span>
                                    </div>
                                    <h2 className="mt-3.5 text-base font-bold text-slate-900 sm:text-lg">
                                        {service.name}
                                    </h2>
                                    <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                                        {service.description}
                                    </p>

                                    {(service.estimated_duration ||
                                        service.estimated_cost) && (
                                        <div className="mt-4 flex flex-wrap gap-3 text-xs">
                                            {service.estimated_duration && (
                                                <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-1.5">
                                                    <span className="block text-[10px] font-bold text-slate-400 uppercase">
                                                        Estimasi Waktu:
                                                    </span>
                                                    <span className="font-bold text-slate-800">
                                                        {
                                                            service.estimated_duration
                                                        }
                                                    </span>
                                                </div>
                                            )}
                                            {service.estimated_cost && (
                                                <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-1.5">
                                                    <span className="block text-[10px] font-bold text-slate-400 uppercase">
                                                        Tarif PNBP:
                                                    </span>
                                                    <span className="font-bold text-blue-700">
                                                        {service.estimated_cost}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
                                    <Button
                                        asChild
                                        variant="outline"
                                        size="sm"
                                        className="rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
                                    >
                                        <Link href={`/layanan/${service.code}`}>
                                            Detail & Syarat
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        size="sm"
                                        className="rounded-full bg-blue-700 px-5 text-xs font-bold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-800 active:scale-95"
                                    >
                                        <Link
                                            href={
                                                auth?.user
                                                    ? `/pengajuan/buat/${service.code}`
                                                    : '/login'
                                            }
                                        >
                                            Ajukan Surat
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Footer */}
            <footer className="border-t border-gray-100 bg-white py-8 text-center text-xs text-gray-400">
                &copy; {new Date().getFullYear()} SIPESAT — Polres Tulang Bawang
                Barat. Pelayanan Presisi.
            </footer>
        </div>
    );
}
