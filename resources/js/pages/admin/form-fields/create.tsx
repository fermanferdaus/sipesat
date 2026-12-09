import { Head } from '@inertiajs/react';
import { BackLink, PageHeader } from '@/components/common';
import { FlashAlert } from '@/components/feedback';
import { FormFieldCreateForm } from '@/features/admin';
import AppLayout from '@/layouts/app-layout';
import type { Service } from '@/types/models';

type Props = {
    service: Service;
    nextSortOrder?: number;
};

export default function AdminCreateFormField({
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
                    title: 'Tambah Kolom Formulir',
                    href: `/admin/layanan/${service.id}/form-fields/create`,
                },
            ]}
        >
            <Head title={`Tambah Kolom Formulir ${service.name} - SIPESAT`} />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <BackLink
                    href={backHref}
                    label="Kembali ke Persyaratan & Formulir"
                />

                <PageHeader
                    eyebrow={`Kolom Formulir Dinamis • ${service.unit || 'Umum'}`}
                    title={`Tambah Kolom Formulir: ${service.name}`}
                    description="Tambahkan kolom pertanyaan khusus yang wajib diisi pemohon saat mengajukan layanan."
                />

                <FlashAlert />

                <FormFieldCreateForm
                    serviceId={service.id}
                    defaultSortOrder={nextSortOrder}
                    cancelHref={backHref}
                />
            </div>
        </AppLayout>
    );
}
