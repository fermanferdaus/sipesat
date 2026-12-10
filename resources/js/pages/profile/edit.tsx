import { Head, usePage } from '@inertiajs/react';
import { FlashAlert } from '@/components/feedback';
import {
    ProfileIdentityForm,
    ProfilePasswordForm,
    ProfilePhotoCard,
} from '@/features/profile';
import AppLayout from '@/layouts/app-layout';
import type { UserProfile } from '@/types/models';

type Props = {
    profile: UserProfile | null;
};

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

export default function ProfileEdit({ profile }: Props) {
    const { auth } = usePage().props;
    const role = auth?.user?.role;
    const isInternal = role === 'admin' || role === 'petugas';
    const dashboardHref =
        role === 'admin'
            ? '/admin/dashboard'
            : role === 'petugas'
              ? '/petugas/dashboard'
              : '/dashboard';

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: dashboardHref },
                { title: 'Profil Saya', href: '/profil' },
            ]}
        >
            <Head title="Profil Saya — SIPESAT" />

            <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="relative overflow-hidden rounded-2xl bg-blue-600 p-6 text-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                    <div
                        aria-hidden
                        className="absolute inset-0"
                        style={{ backgroundImage: gridPattern }}
                    />
                    <div className="relative">
                        <p className="font-mono text-xs font-bold tracking-[0.2em] text-blue-200 uppercase">
                            {isInternal
                                ? 'Profil Personel Internal'
                                : 'Identitas Pemohon'}
                        </p>
                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                            Profil Saya
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100">
                            {isInternal
                                ? 'Kelola foto profil dan keamanan kata sandi akun personel internal Anda.'
                                : 'Lengkapi NIK dan data diri kependudukan Anda untuk memulai permohonan surat kepolisian resmi.'}
                        </p>
                    </div>
                </div>

                <FlashAlert />

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="order-2 space-y-6 lg:order-1 lg:col-span-2">
                        {isInternal ? (
                            <ProfilePasswordForm />
                        ) : (
                            <ProfileIdentityForm profile={profile} />
                        )}
                    </div>
                    <div className="order-1 lg:order-2">
                        <ProfilePhotoCard />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
