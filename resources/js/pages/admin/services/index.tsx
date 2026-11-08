import { Head, Link } from '@inertiajs/react';
import { Clock, Eye, Layers, PlusCircle, Settings2 } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { PageHeader, Pagination } from '@/components/common';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { unwrapData } from '@/lib/utils';
import type { LaravelPaginator, Service } from '@/types/models';

type Props = {
    services: Service[] | LaravelPaginator<Service>;
};

export default function AdminServicesIndex({ services }: Props) {
    const serviceList = unwrapData(services);
    const paginationLinks =
        services && 'links' in services ? services.links : undefined;
    const statusLabels: Record<string, string> = {
        draft: 'Draft',
        active: 'Aktif',
        inactive: 'Nonaktif',
    };

    const statusColors: Record<string, string> = {
        draft: 'border-gray-200 bg-gray-50 text-gray-700',
        active: 'border-green-200 bg-green-50 text-green-700',
        inactive: 'border-red-200 bg-red-50 text-red-700',
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Kelola Layanan', href: '/admin/layanan' },
            ]}
        >
            <Head title="Kelola Layanan - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <PageHeader
                    eyebrow="Master Data Layanan"
                    title="Katalog Layanan Kepolisian"
                    description="Atur jenis surat, instruksi pengambilan fisik, syarat berkas digital, dan isian formulir dinamis."
                    actions={
                        <Button
                            asChild
                            size="sm"
                            className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-blue-700 shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none"
                        >
                            <Link href="/admin/layanan/create">
                                <PlusCircle className="h-4 w-4" />
                                <span>Buat Layanan Baru</span>
                            </Link>
                        </Button>
                    }
                />

                {serviceList.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                            <Layers className="h-6 w-6" />
                        </div>
                        <h3 className="mt-3 text-sm font-semibold text-gray-900">
                            Belum ada master layanan
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                            Buat layanan pertama agar masyarakat dapat mulai
                            mengajukan surat secara online.
                        </p>
                        <Button asChild className="mt-4" size="sm">
                            <Link href="/admin/layanan/create">
                                Buat Layanan Baru
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {serviceList.map((service) => (
                            <div
                                key={service.id}
                                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] transition hover:-translate-y-0.5 hover:border-blue-400 md:flex-row md:items-center"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-sm font-bold text-gray-900">
                                            {service.name}
                                        </h2>
                                        <Badge
                                            variant="outline"
                                            className="border-blue-200 bg-blue-50 font-mono text-xs text-blue-700"
                                        >
                                            {service.code.toUpperCase()}
                                        </Badge>
                                        {service.unit && (
                                            <Badge
                                                variant="outline"
                                                className="border-slate-200 bg-slate-50 text-xs text-slate-700"
                                            >
                                                {service.unit}
                                            </Badge>
                                        )}
                                        <Badge
                                            variant="outline"
                                            className={
                                                statusColors[
                                                    service.publication_status
                                                ] ?? 'bg-gray-100 text-gray-700'
                                            }
                                        >
                                            {statusLabels[
                                                service.publication_status
                                            ] ?? service.publication_status}
                                        </Badge>
                                    </div>

                                    <p className="mt-1.5 line-clamp-2 text-xs text-gray-600">
                                        {service.description}
                                    </p>

                                    <div className="mt-2.5 flex flex-wrap gap-4 text-[11px] text-gray-500">
                                        {service.estimated_duration && (
                                            <span className="flex items-center gap-1">
                                                <Clock className="h-3 w-3 text-gray-400" />
                                                <span>
                                                    Durasi:{' '}
                                                    {service.estimated_duration}
                                                </span>
                                            </span>
                                        )}
                                        {service.estimated_cost && (
                                            <span>
                                                Biaya: {service.estimated_cost}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2">
                                    <Button
                                        asChild
                                        size="sm"
                                        variant="outline"
                                        className="h-8 gap-1 text-xs"
                                    >
                                        <Link
                                            href={`/admin/layanan/${service.id}`}
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                            <span>Detail & Syarat</span>
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        size="sm"
                                        variant="outline"
                                        className="h-8 gap-1 text-xs"
                                    >
                                        <Link
                                            href={`/admin/layanan/${service.id}/edit`}
                                        >
                                            <Settings2 className="h-3.5 w-3.5" />
                                            <span>Edit</span>
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        ))}

                        <Pagination links={paginationLinks} />
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
