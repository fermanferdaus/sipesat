import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { PublicFooter, PublicNav, PublicTopBar } from '@/components/layout';
import { Button } from '@/components/ui/button';
import type { Service } from '@/types/models';

type ServiceItem = Pick<
    Service,
    | 'id'
    | 'code'
    | 'name'
    | 'unit'
    | 'description'
    | 'estimated_duration'
    | 'estimated_cost'
    | 'source_reference'
> & {
    requirements?: {
        label: string;
        requirement_type: string;
    }[];
};

type Props = {
    services: ServiceItem[];
    contact?: {
        address?: string;
        phone?: string;
        email?: string;
    };
};

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

const eyebrowOnBlue =
    'font-mono text-xs font-bold uppercase tracking-[0.2em] text-blue-100';

function pad(n: number) {
    return String(n).padStart(2, '0');
}

export default function Services({ services, contact }: Props) {
    const { auth } = usePage().props;

    return (
        <div className="min-h-screen bg-white text-slate-900 antialiased">
            <Head title="Katalog Layanan Surat — SIPESAT Polres Tulang Bawang Barat" />

            <PublicTopBar />
            <PublicNav />

            {/* Hero */}
            <section className="relative w-full overflow-hidden bg-blue-600 px-6 py-14 text-white sm:py-16 lg:px-16 xl:px-24">
                <div
                    aria-hidden
                    className="absolute inset-0"
                    style={{ backgroundImage: gridPattern }}
                />
                <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <div className="max-w-2xl">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.15em] text-blue-200 uppercase transition-colors hover:text-white"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Beranda
                        </Link>
                        <p className={`${eyebrowOnBlue} mt-4`}>Layanan</p>
                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl xl:text-5xl">
                            Katalog layanan surat
                        </h1>
                        <p className="mt-3 text-sm leading-relaxed text-blue-100 sm:text-base">
                            Pilih jenis surat yang ingin diajukan, periksa
                            persyaratan berkas, dan ajukan permohonan secara
                            online.
                        </p>
                    </div>
                    <p className="hidden shrink-0 font-mono text-sm font-bold tracking-widest text-blue-200 sm:block">
                        [ {pad(services.length)} LAYANAN ]
                    </p>
                </div>
            </section>

            {/* Kartu layanan */}
            <main className="w-full bg-slate-50 px-6 py-16 lg:px-16 xl:px-24">
                <div className="mx-auto w-full max-w-7xl">
                    {services.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
                            Belum ada layanan aktif yang dapat ditampilkan.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                            {services.map((service, index) => (
                                <div
                                    key={service.id}
                                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 transition-all duration-200 hover:-translate-y-1 hover:border-blue-600/40 hover:shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="font-mono text-xs font-bold tracking-[0.2em] text-blue-700 uppercase">
                                                {service.code}
                                            </span>
                                            <span className="font-mono text-xs text-slate-300 transition-colors group-hover:text-blue-600">
                                                {pad(index + 1)}
                                            </span>
                                        </div>
                                        <h2 className="mt-2 text-lg font-bold tracking-tight text-slate-900">
                                            {service.name}
                                        </h2>
                                        {service.unit && (
                                            <p className="mt-1 font-mono text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                                                {service.unit}
                                            </p>
                                        )}
                                        <p className="mt-3 text-sm leading-relaxed text-slate-600">
                                            {service.description}
                                        </p>

                                        <div className="mt-5 grid grid-cols-3 divide-x divide-slate-100 border-y border-slate-100 py-3.5">
                                            <div className="pr-3">
                                                <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                                    Estimasi
                                                </p>
                                                <p className="mt-1 line-clamp-2 text-xs font-semibold text-slate-900">
                                                    {service.estimated_duration ||
                                                        '1 hari kerja'}
                                                </p>
                                            </div>
                                            <div className="px-3">
                                                <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                                    Biaya
                                                </p>
                                                <p className="mt-1 line-clamp-2 text-xs font-semibold text-blue-700">
                                                    {service.estimated_cost ||
                                                        'Gratis'}
                                                </p>
                                            </div>
                                            <div className="pl-3">
                                                <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                                    Berkas
                                                </p>
                                                <p className="mt-1 text-xs font-semibold text-slate-900">
                                                    {service.requirements
                                                        ?.length ?? 0}{' '}
                                                    item
                                                </p>
                                            </div>
                                        </div>

                                        {service.requirements &&
                                            service.requirements.length > 0 && (
                                                <p className="mt-4 text-xs leading-relaxed text-slate-500">
                                                    <span className="font-semibold text-slate-700">
                                                        Syarat utama:{' '}
                                                    </span>
                                                    {service.requirements
                                                        .slice(0, 3)
                                                        .map((r) => r.label)
                                                        .join(', ')}
                                                    {service.requirements
                                                        .length > 3
                                                        ? ', dan lainnya.'
                                                        : '.'}
                                                </p>
                                            )}
                                    </div>

                                    <div className="mt-6 flex items-center justify-end gap-2">
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                            className="rounded-full border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                        >
                                            <Link
                                                href={`/layanan/${service.code}`}
                                            >
                                                Detail Syarat
                                            </Link>
                                        </Button>
                                        <Button
                                            asChild
                                            size="sm"
                                            className="rounded-full bg-blue-600 px-5 text-xs font-semibold text-white shadow-[3px_3px_0_0_#1e3a8a] hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                                        >
                                            <Link
                                                href={
                                                    auth?.user
                                                        ? `/pengajuan/buat/${service.code}`
                                                        : '/login'
                                                }
                                            >
                                                Ajukan Sekarang
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <PublicFooter
                variant="full"
                services={services}
                contact={contact}
            />
        </div>
    );
}
