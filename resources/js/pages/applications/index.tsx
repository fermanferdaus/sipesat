import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    FileText,
    Filter,
    PlusCircle,
    RotateCcw,
    Search,
} from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Pagination } from '@/components/common';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { unwrapData } from '@/lib/utils';
import {
    STATUS_COLORS,
    STATUS_LABELS,
    type Application,
    type ApplicationStatus,
    type LaravelPaginator,
} from '@/types/models';

type Props = {
    applications: Application[] | LaravelPaginator<Application>;
    filters: {
        status?: ApplicationStatus;
        search?: string;
    };
};

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

export default function ApplicationsIndex({ applications, filters }: Props) {
    const { flash } = usePage().props;
    const [status, setStatus] = useState(filters.status ?? '');
    const [search, setSearch] = useState(filters.search ?? '');

    const appList = unwrapData(applications);
    const paginationLinks =
        applications && 'links' in applications
            ? applications.links
            : undefined;

    const handleFilter = () => {
        router.get(
            '/pengajuan',
            {
                status: status && status !== 'all' ? status : undefined,
                search: search || undefined,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleReset = () => {
        setStatus('');
        setSearch('');
        router.get('/pengajuan');
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Pengajuan Saya', href: '/pengajuan' },
            ]}
        >
            <Head title="Pengajuan Saya — SIPESAT" />

            <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
                {/* Hero Blue Banner */}
                <div className="relative overflow-hidden rounded-2xl bg-blue-600 p-6 text-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                    <div
                        aria-hidden
                        className="absolute inset-0"
                        style={{ backgroundImage: gridPattern }}
                    />
                    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="font-mono text-xs font-bold tracking-[0.2em] text-blue-200 uppercase">
                                Riwayat Permohonan
                            </p>
                            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                                Daftar Pengajuan Saya
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-blue-100">
                                Pantau riwayat dan perkembangan proses
                                verifikasi berkas surat kepolisian Anda secara
                                terperinci.
                            </p>
                        </div>
                        <Button
                            asChild
                            size="sm"
                            className="shrink-0 rounded-full bg-white px-6 py-2.5 text-xs font-bold text-blue-700 shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none"
                        >
                            <Link href="/pengajuan/buat" className="gap-2">
                                <PlusCircle className="h-4 w-4 text-blue-700" />
                                <span>Buat Pengajuan Baru</span>
                            </Link>
                        </Button>
                    </div>
                </div>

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

                {/* Filters */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                            <Search className="absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
                            <Input
                                placeholder="Cari nomor registrasi..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="h-11 rounded-xl border-slate-300 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                            />
                        </div>
                        <Select
                            value={status || 'all'}
                            onValueChange={(val) =>
                                setStatus(val === 'all' ? '' : val)
                            }
                        >
                            <SelectTrigger className="w-full rounded-xl border-slate-300 text-sm text-slate-900 focus-visible:border-blue-700 data-[size=default]:h-11 sm:w-56">
                                <SelectValue placeholder="Semua Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    Semua Status
                                </SelectItem>
                                {Object.entries(STATUS_LABELS).map(([k, v]) => (
                                    <SelectItem key={k} value={k}>
                                        {v}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <div className="flex items-center gap-2">
                            <Button
                                onClick={handleFilter}
                                size="sm"
                                className="h-11 rounded-full bg-blue-600 px-5 text-xs font-semibold text-white shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                            >
                                <Filter className="h-3.5 w-3.5" />
                                <span>Terapkan</span>
                            </Button>
                            <Button
                                onClick={handleReset}
                                variant="outline"
                                size="sm"
                                className="h-11 rounded-full border border-slate-300 bg-white px-5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>Reset</span>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Application List */}
                {appList.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-blue-50 text-blue-700">
                            <FileText className="h-7 w-7" />
                        </div>
                        <h3 className="mt-4 text-base font-bold text-slate-900">
                            Tidak ada pengajuan ditemukan
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                            Coba ubah kata kunci filter atau ajukan permohonan
                            surat baru.
                        </p>
                        <Button
                            asChild
                            className="mt-5 rounded-full bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                            size="sm"
                        >
                            <Link href="/pengajuan/buat">
                                Ajukan Permohonan
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {appList.map((app) => (
                            <Link
                                key={app.id}
                                href={`/pengajuan/${app.id}`}
                                className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] transition-all hover:-translate-y-0.5 hover:border-blue-700/60 hover:bg-blue-50/20"
                            >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono text-sm font-bold text-slate-900">
                                                {app.registration_number}
                                            </span>
                                            <span className="text-slate-300">
                                                •
                                            </span>
                                            <span className="truncate text-sm font-semibold text-slate-700">
                                                {app.service?.name}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Diajukan pada{' '}
                                            {new Date(
                                                app.created_at,
                                            ).toLocaleDateString('id-ID', {
                                                day: 'numeric',
                                                month: 'long',
                                                year: 'numeric',
                                            })}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span
                                            className={`rounded-full border border-current/30 px-3 py-1 font-mono text-[11px] font-bold tracking-wider uppercase ${
                                                STATUS_COLORS[
                                                    app.status as ApplicationStatus
                                                ] ?? 'bg-gray-100 text-gray-700'
                                            }`}
                                        >
                                            {STATUS_LABELS[
                                                app.status as ApplicationStatus
                                            ] ?? app.status}
                                        </span>
                                        <ArrowRight className="hidden h-4 w-4 text-slate-400 sm:block" />
                                    </div>
                                </div>
                            </Link>
                        ))}

                        <Pagination links={paginationLinks} />
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
