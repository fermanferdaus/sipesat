import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { PublicFooter, PublicNav, PublicTopBar } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { ServiceDetailRequirements } from '@/features/landing';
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

export default function ServiceDetail({ service, services, contact }: Props) {
    const { auth } = usePage().props;

    const onlineUploads =
        service.requirements?.filter((r) => r.is_online_upload) ?? [];
    const physicalDocs =
        service.requirements?.filter((r) => r.is_physical_document) ?? [];
    const applyUrl = auth?.user ? `/pengajuan/buat/${service.code}` : '/login';

    return (
        <div className="min-h-screen w-full overflow-x-clip bg-white text-slate-900 antialiased">
            <Head
                title={`${service.name} — SIPESAT Polres Tulang Bawang Barat`}
            />

            <PublicTopBar />
            <PublicNav />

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

                    <p className="mt-4 font-mono text-xs font-bold tracking-[0.2em] text-blue-100 uppercase">
                        Layanan {service.code.toUpperCase()}
                        {service.unit ? ` — ${service.unit}` : ''}
                    </p>

                    <h1 className="mt-2 max-w-4xl text-3xl font-extrabold tracking-tight sm:text-4xl xl:text-5xl">
                        {service.name}
                    </h1>

                    <p className="mt-3 max-w-3xl text-sm leading-relaxed text-blue-100 sm:text-base">
                        {service.description}
                    </p>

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

            <ServiceDetailRequirements service={service} />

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
