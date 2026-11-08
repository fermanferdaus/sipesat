import { Link } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { LandingServiceItem } from './hero-section';

type Props = {
    services: LandingServiceItem[];
    isAuthenticated: boolean;
};

function pad(n: number) {
    return String(n).padStart(2, '0');
}

export function ServicesCatalogSection({ services, isAuthenticated }: Props) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    const categories = useMemo(() => {
        const units = Array.from(
            new Set(services.map((s) => s.unit).filter(Boolean)),
        ) as string[];
        return [
            { key: 'all', label: 'Semua Layanan' },
            ...units.map((u) => ({ key: u, label: u })),
        ];
    }, [services]);

    const filteredServices = useMemo(() => {
        return services.filter((service) => {
            const matchesSearch =
                service.name
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                service.code
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                (service.description &&
                    service.description
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase()));

            const matchesCategory =
                selectedCategory === 'all' || service.unit === selectedCategory;

            return matchesSearch && matchesCategory;
        });
    }, [services, searchQuery, selectedCategory]);

    return (
        <section
            id="layanan"
            className="w-full scroll-mt-20 bg-slate-50 px-6 py-20 sm:py-24 lg:px-16 xl:px-24"
        >
            <div className="mx-auto w-full max-w-7xl">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <div className="max-w-2xl">
                        <p className="font-mono text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
                            Layanan
                        </p>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                            Jenis surat yang dapat diajukan
                        </h2>
                        <p className="mt-3 text-sm text-slate-600">
                            Semua layanan berikut dapat diajukan secara online
                            oleh masyarakat Kabupaten Tulang Bawang Barat.
                        </p>
                    </div>
                    <p className="hidden shrink-0 font-mono text-sm font-bold tracking-widest text-blue-600 sm:block">
                        [ {pad(filteredServices.length)} /{' '}
                        {pad(services.length)} ]
                    </p>
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                        <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <Input
                            placeholder="Cari jenis surat…"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="h-11 rounded-full border-slate-200 bg-white pl-11 text-sm"
                        />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {categories.map((cat) => (
                            <button
                                key={cat.key}
                                type="button"
                                onClick={() => setSelectedCategory(cat.key)}
                                className={`rounded-full px-4 py-2 font-mono text-xs font-bold tracking-wide uppercase transition-colors ${
                                    selectedCategory === cat.key
                                        ? 'bg-blue-600 text-white shadow-[3px_3px_0_0_#1e3a8a]'
                                        : 'bg-white text-slate-600 shadow-[3px_3px_0_0_rgba(148,163,184,0.4)] hover:bg-slate-100'
                                }`}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>
                </div>

                {filteredServices.length === 0 ? (
                    <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        Tidak ada layanan yang cocok dengan pencarian Anda.
                    </div>
                ) : (
                    <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
                        {filteredServices.map((service, index) => {
                            const onlineReqs =
                                service.requirements?.filter(
                                    (r) => r.is_online_upload,
                                ) ?? [];
                            const physicalReqs =
                                service.requirements?.filter(
                                    (r) => r.is_physical_document,
                                ) ?? [];

                            return (
                                <div
                                    key={service.id}
                                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] transition-all duration-200 hover:-translate-y-1 hover:border-blue-600/40"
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
                                        <h3 className="mt-2 text-lg font-bold tracking-tight text-slate-900">
                                            {service.name}
                                        </h3>
                                        <p className="mt-1 font-mono text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                                            {service.unit ||
                                                'Pelayanan Terpadu'}
                                        </p>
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
                                                    Dokumen
                                                </p>
                                                <p className="mt-1 text-xs font-semibold text-slate-900">
                                                    {onlineReqs.length} unggah
                                                    <br />
                                                    {physicalReqs.length} fisik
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
                                                    isAuthenticated
                                                        ? `/pengajuan/buat/${service.code}`
                                                        : '/login'
                                                }
                                            >
                                                Ajukan Sekarang
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}
