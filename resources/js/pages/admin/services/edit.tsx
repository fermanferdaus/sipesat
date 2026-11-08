import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { FormEventHandler } from 'react';
import { PageHeader } from '@/components/common';
import { FlashAlert } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { ServiceForm, type ServiceFormValues } from '@/features/admin';
import AppLayout from '@/layouts/app-layout';
import type { Service } from '@/types/models';

type Props = {
    service: Service;
};

export default function AdminEditService({ service }: Props) {
    const { data, setData, put, processing, errors } =
        useForm<ServiceFormValues>({
            code: service.code,
            name: service.name,
            unit: service.unit ?? '',
            description: service.description,
            publication_status: service.publication_status,
            pickup_instructions: service.pickup_instructions ?? '',
            estimated_duration: service.estimated_duration ?? '',
            estimated_cost: service.estimated_cost ?? '',
            source_reference: service.source_reference ?? '',
        });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(`/admin/layanan/${service.id}`);
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Kelola Layanan', href: '/admin/layanan' },
                {
                    title: `Edit ${service.name}`,
                    href: `/admin/layanan/${service.id}/edit`,
                },
            ]}
        >
            <Head title={`Edit Layanan ${service.name} - SIPESAT`} />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <PageHeader
                    eyebrow="Master Data Layanan"
                    title={`Edit: ${service.name}`}
                    description="Perbarui informasi dasar layanan, estimasi biaya, dasar hukum, dan petunjuk pengambilan."
                    actions={
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="rounded-full border border-white/40 bg-blue-700/60 text-xs font-semibold text-white hover:bg-white hover:text-blue-700"
                        >
                            <Link href="/admin/layanan" className="gap-1.5">
                                <ArrowLeft className="h-3.5 w-3.5" />
                                <span>Kembali ke Daftar Layanan</span>
                            </Link>
                        </Button>
                    }
                />

                <FlashAlert />

                <ServiceForm
                    title="Edit Master Layanan"
                    subtitle="Perbarui detail informasi, estimasi, atau status publikasi"
                    submitLabel="Simpan Perubahan"
                    data={data}
                    errors={errors}
                    processing={processing}
                    onChange={setData}
                    onSubmit={submit}
                />
            </div>
        </AppLayout>
    );
}
