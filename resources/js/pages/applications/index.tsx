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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    STATUS_LABELS,
    STATUS_COLORS,
    type Application,
    type ApplicationStatus,
} from '@/types/models';

type Props = {
    applications: Application[];
    filters: {
        status?: ApplicationStatus;
        search?: string;
    };
};

export default function ApplicationsIndex({ applications, filters }: Props) {
    const { flash } = usePage().props;
    const [status, setStatus] = useState(filters.status ?? '');
    const [search, setSearch] = useState(filters.search ?? '');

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
            <Head title="Pengajuan Saya - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                            Daftar Pengajuan Saya
                        </h1>
                        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                            Pantau riwayat dan perkembangan proses berkas surat
                            Anda secara terperinci.
                        </p>
                    </div>
                    <Button
                        asChild
                        size="sm"
                        className="bg-blue-700 text-white hover:bg-blue-800"
                    >
                        <Link href="/layanan" className="gap-1.5">
                            <PlusCircle className="h-4 w-4" />
                            <span>Buat Pengajuan Baru</span>
                        </Link>
                    </Button>
                </div>

                {flash?.message && (
                    <div
                        className={`rounded-lg border p-3.5 text-xs font-medium ${
                            flash.type === 'error'
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : 'border-green-200 bg-green-50 text-green-700'
                        }`}
                    >
                        {flash.message}
                    </div>
                )}

                {/* Filters */}
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs">
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                            <Search className="absolute top-2.5 left-3 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Cari nomor registrasi..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9 text-xs sm:text-sm"
                            />
                        </div>
                        <Select
                            value={status || 'all'}
                            onValueChange={(val) =>
                                setStatus(val === 'all' ? '' : val)
                            }
                        >
                            <SelectTrigger className="w-full text-xs sm:w-56 sm:text-sm">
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
                                className="gap-1.5 bg-blue-700 text-white hover:bg-blue-800"
                            >
                                <Filter className="h-3.5 w-3.5" />
                                <span>Terapkan</span>
                            </Button>
                            <Button
                                onClick={handleReset}
                                variant="outline"
                                size="sm"
                                className="gap-1.5"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>Reset</span>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Application List */}
                {applications.length === 0 ? (
                    <div className="rounded-xl border border-gray-200 bg-white py-16 text-center shadow-xs">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                            <FileText className="h-6 w-6" />
                        </div>
                        <h3 className="mt-3 text-sm font-semibold text-gray-900">
                            Tidak ada pengajuan ditemukan
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                            Coba ubah kata kunci filter atau ajukan permohonan
                            baru.
                        </p>
                        <Button
                            asChild
                            className="mt-4 bg-blue-700 text-white hover:bg-blue-800"
                            size="sm"
                        >
                            <Link href="/layanan">Ajukan Permohonan</Link>
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {applications.map((app) => (
                            <Link
                                key={app.id}
                                href={`/pengajuan/${app.id}`}
                                className="block rounded-xl border border-gray-200 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-sm"
                            >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono text-sm font-bold text-gray-900">
                                                {app.registration_number}
                                            </span>
                                            <span className="text-gray-300">
                                                •
                                            </span>
                                            <span className="truncate text-sm font-medium text-gray-700">
                                                {app.service?.name}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs text-gray-500">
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
                                        <Badge
                                            className={
                                                STATUS_COLORS[
                                                    app.status as ApplicationStatus
                                                ]
                                            }
                                        >
                                            {STATUS_LABELS[
                                                app.status as ApplicationStatus
                                            ] ?? app.status}
                                        </Badge>
                                        <ArrowRight className="hidden h-4 w-4 text-gray-400 sm:block" />
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
