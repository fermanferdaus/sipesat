import { Head } from '@inertiajs/react';
import { BackLink, PageHeader } from '@/components/common';
import { FlashAlert } from '@/components/feedback';
import { RequirementCreateForm } from '@/features/admin';
import AppLayout from '@/layouts/app-layout';
import type { Service, ServiceRequirement } from '@/types/models';

type Props = {
    service: Service;
    requirement: ServiceRequirement;
};

export default function AdminEditRequirement({ service, requirement }: Props) {
    const backHref = `/admin/layanan/${service.id}/persyaratan`;

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Kelola Layanan', href: '/admin/layanan' },
                { title: service.name, href: `/admin/layanan/${service.id}` },
                { title: 'Persyaratan & Formulir', href: backHref },
                {
                    title: `Edit ${requirement.label}`,
                    href: `/admin/persyaratan/${requirement.id}/edit`,
                },
            ]}
        >
            <Head title={`Edit Persyaratan ${requirement.label} - SIPESAT`} />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <BackLink
                    href={backHref}
                    label="Kembali ke Persyaratan & Formulir"
                />

                <PageHeader
                    eyebrow={`Konfigurasi Dokumen • ${service.unit || 'Umum'}`}
                    title={`Edit Persyaratan: ${requirement.label}`}
                    description={`Perbarui aturan berkas persyaratan untuk layanan ${service.name}.`}
                />

                <FlashAlert />

                <RequirementCreateForm
                    serviceId={service.id}
                    requirement={requirement}
                    cancelHref={backHref}
                />
            </div>
        </AppLayout>
    );
}
