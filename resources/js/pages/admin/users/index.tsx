import { Head, Link, router } from '@inertiajs/react';
import {
    Edit2,
    Filter,
    PlusCircle,
    RotateCcw,
    Search,
    Users,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { PageHeader, Pagination } from '@/components/common';
import { FlashAlert } from '@/components/feedback';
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
import { UserCreateForm } from '@/features/admin';
import AppLayout from '@/layouts/app-layout';
import { unwrapData } from '@/lib/utils';
import type { User } from '@/types/auth';
import type { LaravelPaginator } from '@/types/models';

type Props = {
    users: User[] | LaravelPaginator<User>;
    filters: {
        role?: string;
        search?: string;
    };
};

const getRoleCode = (role: User['role']) =>
    typeof role === 'object' && role !== null ? role.code : role;

const ROLE_LABELS: Record<string, string> = {
    masyarakat: 'Masyarakat',
    petugas: 'Petugas',
    admin: 'Admin',
};

const ROLE_COLORS: Record<string, string> = {
    masyarakat: 'bg-gray-100 text-gray-700 border-gray-200',
    petugas: 'bg-blue-50 text-blue-700 border-blue-200',
    admin: 'bg-purple-50 text-purple-700 border-purple-200',
};

export default function AdminUsersIndex({ users, filters }: Props) {
    const [role, setRole] = useState(filters.role ?? '');
    const [search, setSearch] = useState(filters.search ?? '');
    const [showCreateForm, setShowCreateForm] = useState(false);

    const userList = unwrapData(users);
    const paginationLinks = users && 'links' in users ? users.links : undefined;

    const handleFilter = () => {
        router.get(
            '/admin/pengguna',
            {
                role: role && role !== 'all' ? role : undefined,
                search: search || undefined,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleReset = () => {
        setRole('');
        setSearch('');
        router.get('/admin/pengguna');
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Kelola Pengguna', href: '/admin/pengguna' },
            ]}
        >
            <Head title="Kelola Pengguna - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <PageHeader
                    eyebrow="Hak Akses & Otorisasi"
                    title="Manajemen Pengguna & Peran"
                    description="Kelola hak akses sistem (Admin, Petugas, Masyarakat) serta kelengkapan profil NIK pemohon."
                    actions={
                        <Button
                            type="button"
                            onClick={() => setShowCreateForm((prev) => !prev)}
                            size="sm"
                            className={
                                showCreateForm
                                    ? 'rounded-full border border-white/40 bg-blue-700/60 text-xs font-semibold text-white hover:bg-white hover:text-blue-700'
                                    : 'rounded-full bg-white px-5 py-2.5 text-xs font-bold text-blue-700 shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none'
                            }
                        >
                            {showCreateForm ? (
                                <>
                                    <X className="h-4 w-4" />
                                    <span>Tutup Form</span>
                                </>
                            ) : (
                                <>
                                    <PlusCircle className="h-4 w-4 text-blue-700" />
                                    <span>Tambah Petugas / Admin</span>
                                </>
                            )}
                        </Button>
                    }
                />

                <FlashAlert />

                {showCreateForm && (
                    <UserCreateForm
                        onCancel={() => setShowCreateForm(false)}
                        onSuccess={() => setShowCreateForm(false)}
                    />
                )}

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="relative sm:col-span-2">
                            <Search className="absolute top-3 left-3 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Cari nama atau email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9 text-xs sm:text-sm"
                            />
                        </div>

                        <Select
                            value={role || 'all'}
                            onValueChange={(val) =>
                                setRole(val === 'all' ? '' : val)
                            }
                        >
                            <SelectTrigger className="text-xs sm:text-sm">
                                <SelectValue placeholder="Semua Peran" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Semua Peran</SelectItem>
                                <SelectItem value="masyarakat">
                                    Masyarakat
                                </SelectItem>
                                <SelectItem value="petugas">Petugas</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-gray-100 pt-4">
                        <Button onClick={handleFilter}>
                            <Filter className="h-3.5 w-3.5" />
                            <span>Terapkan Filter</span>
                        </Button>
                        <Button onClick={handleReset} variant="outline">
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Reset</span>
                        </Button>
                    </div>
                </div>

                {userList.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                            <Users className="h-6 w-6" />
                        </div>
                        <h3 className="mt-3 text-sm font-semibold text-gray-900">
                            Tidak ada pengguna ditemukan
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                            Sesuaikan kata kunci pencarian atau filter peran.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {userList.map((user) => {
                            const roleCode = getRoleCode(user.role);
                            const roleName =
                                typeof user.role === 'object' &&
                                user.role !== null
                                    ? user.role.name
                                    : (ROLE_LABELS[roleCode] ?? roleCode);

                            return (
                                <div
                                    key={user.id}
                                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] transition hover:-translate-y-0.5 hover:border-blue-400 sm:flex-row sm:items-center"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="text-sm font-semibold text-gray-900">
                                                {user.name}
                                            </p>
                                            <Badge
                                                variant="outline"
                                                className={
                                                    ROLE_COLORS[roleCode] ??
                                                    'border-gray-200 bg-gray-100 text-gray-700'
                                                }
                                            >
                                                {roleName}
                                            </Badge>
                                            {roleCode === 'masyarakat' &&
                                                !user.has_complete_profile && (
                                                    <Badge
                                                        variant="outline"
                                                        className="border-amber-200 bg-amber-50 text-[10px] text-amber-700"
                                                    >
                                                        Profil Belum Lengkap
                                                    </Badge>
                                                )}
                                        </div>
                                        <p className="mt-1 text-xs text-gray-500">
                                            {user.email}
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-2">
                                        <Button
                                            asChild
                                            size="sm"
                                            variant="outline"
                                            className="h-8 gap-1.5 text-xs hover:border-blue-300"
                                        >
                                            <Link
                                                href={`/admin/pengguna/${user.id}/edit`}
                                            >
                                                <Edit2 className="h-3.5 w-3.5" />
                                                <span>Kelola Akses</span>
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}

                        <Pagination links={paginationLinks} />
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
