import { Head } from '@inertiajs/react';
import { BackLink, PageHeader } from '@/components/common';
import { FlashAlert } from '@/components/feedback';
import { UserCreateForm } from '@/features/admin';
import AppLayout from '@/layouts/app-layout';

export default function AdminCreateUser() {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Kelola Pengguna', href: '/admin/pengguna' },
                {
                    title: 'Tambah Petugas / Admin',
                    href: '/admin/pengguna/create',
                },
            ]}
        >
            <Head title="Tambah Petugas / Admin - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <BackLink
                    href="/admin/pengguna"
                    label="Kembali ke Daftar Pengguna"
                />

                <PageHeader
                    eyebrow="Hak Akses & Otorisasi"
                    title="Tambah Personel Internal"
                    description="Buat akun baru untuk petugas loket atau administrator sistem SIPESAT."
                />

                <FlashAlert />

                <UserCreateForm cancelHref="/admin/pengguna" />
            </div>
        </AppLayout>
    );
}
