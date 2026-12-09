import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ShieldAlert, Trash2 } from 'lucide-react';
import { FormEventHandler, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { BackLink, ConfirmModal, PageHeader } from '@/components/common';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { InputError } from '@/components/feedback/input-error';
import type { User, UserRole } from '@/types/auth';

type Props = {
    user: User;
};

export default function AdminEditUser({ user }: Props) {
    const { auth, flash } = usePage().props;

    const initialRole =
        typeof user.role === 'object' && user.role !== null
            ? user.role.code
            : (user.role ?? 'masyarakat');
    const canDelete = user.id !== auth?.user?.id && initialRole !== 'admin';
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const { data, setData, put, processing, errors } = useForm({
        name: user.name ?? '',
        role: initialRole,
        account_status: user.account_status ?? 'active',
        password: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(`/admin/pengguna/${user.id}`);
    };

    const confirmDelete = () => {
        router.delete(`/admin/pengguna/${user.id}`, {
            onStart: () => setIsDeleting(true),
            onFinish: () => setIsDeleting(false),
        });
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Kelola Pengguna', href: '/admin/pengguna' },
                {
                    title: `Edit ${user.name}`,
                    href: `/admin/pengguna/${user.id}/edit`,
                },
            ]}
        >
            <Head title={`Edit Pengguna ${user.name} - SIPESAT`} />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <BackLink
                    href="/admin/pengguna"
                    label="Kembali ke Daftar Pengguna"
                />

                <PageHeader
                    eyebrow="Hak Akses & Otorisasi"
                    title={`Ubah Pengguna: ${user.name}`}
                    description="Atur tingkat kewenangan akses pengguna, status akun aktif/nonaktif, serta kata sandi akun internal."
                />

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

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                    <div className="border-b border-gray-100 pb-4">
                        <h1 className="text-lg font-bold text-gray-900">
                            Ubah Peran Pengguna
                        </h1>
                        <p className="mt-0.5 text-xs text-gray-500">
                            Atur tingkat kewenangan akses pengguna pada sistem
                            SIPESAT
                        </p>
                    </div>

                    <form onSubmit={submit} className="mt-6 space-y-5">
                        <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-4">
                            <span className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                                Alamat Email Terdaftar
                            </span>
                            <p className="mt-0.5 text-sm font-medium text-gray-800">
                                {user.email}
                            </p>
                        </div>

                        <div>
                            <Label
                                htmlFor="name"
                                className="text-xs font-semibold text-gray-700"
                            >
                                Nama Pengguna{' '}
                                <span className="text-red-600">*</span>
                            </Label>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(e) =>
                                    setData('name', e.target.value)
                                }
                                className="mt-1.5"
                            />
                            <InputError
                                message={errors.name}
                                className="mt-1"
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <Label
                                    htmlFor="role"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Peran Akun{' '}
                                    <span className="text-red-600">*</span>
                                </Label>
                                <Select
                                    value={data.role}
                                    onValueChange={(val) =>
                                        setData('role', val as UserRole)
                                    }
                                >
                                    <SelectTrigger className="mt-1.5 text-xs sm:text-sm">
                                        <SelectValue placeholder="Pilih Peran" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="masyarakat">
                                            Masyarakat (Pemohon)
                                        </SelectItem>
                                        <SelectItem value="petugas">
                                            Petugas Pelayanan Loket
                                        </SelectItem>
                                        <SelectItem value="admin">
                                            Administrator Sistem
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={errors.role}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label
                                    htmlFor="account_status"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Status Akun{' '}
                                    <span className="text-red-600">*</span>
                                </Label>
                                <Select
                                    value={data.account_status}
                                    onValueChange={(val) =>
                                        setData(
                                            'account_status',
                                            val as
                                                | 'active'
                                                | 'inactive'
                                                | 'suspended',
                                        )
                                    }
                                >
                                    <SelectTrigger className="mt-1.5 text-xs sm:text-sm">
                                        <SelectValue placeholder="Pilih Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">
                                            Aktif
                                        </SelectItem>
                                        <SelectItem value="inactive">
                                            Nonaktif
                                        </SelectItem>
                                        <SelectItem value="suspended">
                                            Ditangguhkan
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={errors.account_status}
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        {data.role !== 'masyarakat' && (
                            <div>
                                <Label
                                    htmlFor="password"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Reset Kata Sandi Baru (Opsional)
                                </Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={data.password}
                                    onChange={(e) =>
                                        setData('password', e.target.value)
                                    }
                                    placeholder="Kosongkan jika tidak ingin mengubah kata sandi..."
                                    className="mt-1.5 text-xs sm:text-sm"
                                />
                                <p className="mt-1 text-[11px] text-gray-400">
                                    Minimal 8 karakter. Hanya untuk akun
                                    internal (Petugas / Admin).
                                </p>
                                <InputError
                                    message={errors.password}
                                    className="mt-1"
                                />
                            </div>
                        )}

                        <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/60 p-3.5 text-xs text-amber-900">
                            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                            <span>
                                <strong>Perhatian:</strong> Perubahan peran dan
                                status akun langsung berlaku seketika. Pastikan
                                sesuai dengan surat tugas personel yang
                                bersangkutan.
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                            <div className="flex items-center gap-3">
                                <Button type="submit" disabled={processing}>
                                    {processing
                                        ? 'Menyimpan...'
                                        : 'Simpan Perubahan'}
                                </Button>
                                <Button asChild variant="outline">
                                    <Link href="/admin/pengguna">Batal</Link>
                                </Button>
                            </div>
                            {canDelete && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => setIsDeleteOpen(true)}
                                    className="gap-1.5 text-red-600 hover:bg-red-50 hover:text-red-700"
                                >
                                    <Trash2 className="h-4 w-4" />
                                    <span>Hapus Akun</span>
                                </Button>
                            )}
                        </div>
                    </form>
                </div>

                <ConfirmModal
                    open={isDeleteOpen}
                    onOpenChange={setIsDeleteOpen}
                    title="Hapus Akun Pengguna"
                    description={
                        <span>
                            Apakah Anda yakin ingin menghapus akun{' '}
                            <strong className="text-slate-900">
                                {user.name || user.email}
                            </strong>
                            ? Seluruh data terkait akun ini akan ikut dihapus
                            dan tindakan ini tidak dapat dibatalkan.
                        </span>
                    }
                    confirmLabel="Ya, Hapus Akun"
                    processing={isDeleting}
                    onConfirm={confirmDelete}
                />
            </div>
        </AppLayout>
    );
}
