import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { BackLink, PageHeader } from '@/components/common';
import { FlashAlert } from '@/components/feedback';
import { ServiceForm, type ServiceFormValues } from '@/features/admin';
import AppLayout from '@/layouts/app-layout';

export default function AdminCreateService() {
    const { data, setData, post, processing, errors } =
        useForm<ServiceFormValues>({
            code: '',
            name: '',
            unit: '',
            description: '',
            publication_status: 'draft',
            pickup_instructions: '',
            estimated_duration: '',
            estimated_cost: '',
            fee_amount: 0,
            source_reference: '',
        });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/admin/layanan');
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Kelola Layanan', href: '/admin/layanan' },
                { title: 'Buat Layanan Baru', href: '/admin/layanan/create' },
            ]}
        >
            <Head title="Buat Layanan Baru - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <BackLink
                    href="/admin/layanan"
                    label="Kembali ke Daftar Layanan"
                />

                <PageHeader
                    eyebrow="Master Data Layanan"
                    title="Buat Layanan Baru"
                    description="Daftarkan jenis surat kepolisian baru yang dapat diajukan secara daring oleh masyarakat."
                />

                <FlashAlert />

                <ServiceForm
                    title="Tambah Layanan Kepolisian"
                    subtitle="Daftarkan jenis surat baru yang dapat diajukan secara daring oleh masyarakat"
                    submitLabel="Simpan Layanan"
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
