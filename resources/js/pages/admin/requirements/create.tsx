import { Head } from '@inertiajs/react';
import { BackLink, PageHeader } from '@/components/common';
import { FlashAlert } from '@/components/feedback';
import { RequirementCreateForm } from '@/features/admin';
import AppLayout from '@/layouts/app-layout';
import type { Service } from '@/types/models';

type Props = {
    service: Service;
    nextSortOrder?: number;
};

export default function AdminCreateRequirement({
    service,
    nextSortOrder,
}: Props) {
    const backHref = `/admin/layanan/${service.id}/persyaratan`;

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Kelola Layanan', href: '/admin/layanan' },
                { title: service.name, href: `/admin/layanan/${service.id}` },
                { title: 'Persyaratan & Formulir', href: backHref },
                {
                    title: 'Tambah Persyaratan',
                    href: `/admin/layanan/${service.id}/persyaratan/create`,
                },
            ]}
        >
            <Head title={`Tambah Persyaratan ${service.name} - SIPESAT`} />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <BackLink
                    href={backHref}
                    label="Kembali ke Persyaratan & Formulir"
                />

                <PageHeader
                    eyebrow={`Konfigurasi Dokumen • ${service.unit || 'Umum'}`}
                    title={`Tambah Persyaratan: ${service.name}`}
                    description="Tambahkan berkas persyaratan digital atau dokumen fisik yang wajib disiapkan pemohon."
                />

                <FlashAlert />

                <RequirementCreateForm
                    serviceId={service.id}
                    defaultSortOrder={nextSortOrder}
                    cancelHref={backHref}
                />
            </div>
        </AppLayout>
    );
}
