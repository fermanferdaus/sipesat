import { Head } from '@inertiajs/react';
import { BackLink, PageHeader } from '@/components/common';
import { FlashAlert } from '@/components/feedback';
import { FormFieldCreateForm } from '@/features/admin';
import AppLayout from '@/layouts/app-layout';
import type { Service, ServiceFormField } from '@/types/models';

type Props = {
    service: Service;
    formField: ServiceFormField;
};

export default function AdminEditFormField({ service, formField }: Props) {
    const backHref = `/admin/layanan/${service.id}/persyaratan`;

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Kelola Layanan', href: '/admin/layanan' },
                { title: service.name, href: `/admin/layanan/${service.id}` },
                { title: 'Persyaratan & Formulir', href: backHref },
                {
                    title: `Edit ${formField.label}`,
                    href: `/admin/form-fields/${formField.id}/edit`,
                },
            ]}
        >
            <Head title={`Edit Kolom Formulir ${formField.label} - SIPESAT`} />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <BackLink
                    href={backHref}
                    label="Kembali ke Persyaratan & Formulir"
                />

                <PageHeader
                    eyebrow={`Kolom Formulir Dinamis • ${service.unit || 'Umum'}`}
                    title={`Edit Kolom Formulir: ${formField.label}`}
                    description={`Perbarui pertanyaan dan validasi formulir untuk layanan ${service.name}.`}
                />

                <FlashAlert />

                <FormFieldCreateForm
                    serviceId={service.id}
                    formField={formField}
                    cancelHref={backHref}
                />
            </div>
        </AppLayout>
    );
}
