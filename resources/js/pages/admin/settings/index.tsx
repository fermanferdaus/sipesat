import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { InputError } from '@/components/feedback/input-error';

type Props = {
    settings: Record<string, string>;
};

export default function AdminSettingsIndex({ settings }: Props) {
    const { flash } = usePage().props;

    const { data, setData, put, processing, errors } = useForm({
        site_name: settings.site_name ?? 'SIPESAT',
        contact_address: settings.contact_address ?? '',
        contact_phone: settings.contact_phone ?? '',
        contact_email: settings.contact_email ?? '',
        contact_hours: settings.contact_hours ?? '',
        max_upload_size_mb: settings.max_upload_size_mb ?? '5',
        allowed_file_types:
            settings.allowed_file_types ?? '.pdf,.jpg,.jpeg,.png',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put('/admin/pengaturan');
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Pengaturan', href: '/admin/pengaturan' },
            ]}
        >
            <Head title="Pengaturan Sistem - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-1">
                    <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                        Pengaturan Sistem & Informasi Loket
                    </h1>
                    <p className="text-xs text-gray-500 sm:text-sm">
                        Konfigurasi nama instansi, kontak layanan loket, dan
                        batasan ukuran berkas unggahan pemohon.
                    </p>
                </div>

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

                <div className="max-w-2xl rounded-xl border border-gray-200 bg-white p-6 shadow-xs">
                    <form onSubmit={submit} className="space-y-6">
                        <div>
                            <Label
                                htmlFor="site_name"
                                className="text-xs font-semibold text-gray-700"
                            >
                                Nama Aplikasi / Instansi{' '}
                                <span className="text-red-600">*</span>
                            </Label>
                            <Input
                                id="site_name"
                                type="text"
                                value={data.site_name}
                                onChange={(e) =>
                                    setData('site_name', e.target.value)
                                }
                                required
                                className="mt-1 text-xs sm:text-sm"
                            />
                            <InputError
                                message={errors.site_name}
                                className="mt-1"
                            />
                        </div>

                        <div className="space-y-4 rounded-lg border border-gray-100 bg-gray-50/50 p-4">
                            <h2 className="text-xs font-bold tracking-wide text-gray-900 uppercase">
                                Informasi Loket & Kontak
                            </h2>

                            <div>
                                <Label
                                    htmlFor="contact_address"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Alamat Fisik Loket Pelayanan
                                </Label>
                                <textarea
                                    id="contact_address"
                                    value={data.contact_address}
                                    onChange={(e) =>
                                        setData(
                                            'contact_address',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Jl. Raya Tulang Bawang Barat..."
                                    className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-xs focus:border-blue-700 focus:ring-1 focus:ring-blue-700 focus:outline-none sm:text-sm"
                                    rows={2}
                                />
                                <InputError
                                    message={errors.contact_address}
                                    className="mt-1"
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <Label
                                        htmlFor="contact_phone"
                                        className="text-xs font-semibold text-gray-700"
                                    >
                                        Nomor Telepon Loket
                                    </Label>
                                    <Input
                                        id="contact_phone"
                                        type="text"
                                        value={data.contact_phone}
                                        onChange={(e) =>
                                            setData(
                                                'contact_phone',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="0812-xxxx-xxxx"
                                        className="mt-1 bg-white text-xs sm:text-sm"
                                    />
                                    <InputError
                                        message={errors.contact_phone}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label
                                        htmlFor="contact_email"
                                        className="text-xs font-semibold text-gray-700"
                                    >
                                        Email Layanan
                                    </Label>
                                    <Input
                                        id="contact_email"
                                        type="email"
                                        value={data.contact_email}
                                        onChange={(e) =>
                                            setData(
                                                'contact_email',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="pelayanan@polres-tubaba.test"
                                        className="mt-1 bg-white text-xs sm:text-sm"
                                    />
                                    <InputError
                                        message={errors.contact_email}
                                        className="mt-1"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label
                                    htmlFor="contact_hours"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Jam Operasional Loket
                                </Label>
                                <Input
                                    id="contact_hours"
                                    type="text"
                                    value={data.contact_hours}
                                    onChange={(e) =>
                                        setData('contact_hours', e.target.value)
                                    }
                                    placeholder="Senin - Jumat, 08:00 - 15:00 WIB"
                                    className="mt-1 bg-white text-xs sm:text-sm"
                                />
                                <InputError
                                    message={errors.contact_hours}
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        <div className="space-y-4 rounded-lg border border-gray-100 bg-gray-50/50 p-4">
                            <h2 className="text-xs font-bold tracking-wide text-gray-900 uppercase">
                                Batasan Unggahan Dokumen
                            </h2>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <Label
                                        htmlFor="max_upload_size_mb"
                                        className="text-xs font-semibold text-gray-700"
                                    >
                                        Batas Ukuran Maksimal (MB)
                                    </Label>
                                    <Input
                                        id="max_upload_size_mb"
                                        type="number"
                                        value={data.max_upload_size_mb}
                                        onChange={(e) =>
                                            setData(
                                                'max_upload_size_mb',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 bg-white text-xs sm:text-sm"
                                    />
                                    <InputError
                                        message={errors.max_upload_size_mb}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label
                                        htmlFor="allowed_file_types"
                                        className="text-xs font-semibold text-gray-700"
                                    >
                                        Ekstensi Diizinkan (Koma)
                                    </Label>
                                    <Input
                                        id="allowed_file_types"
                                        type="text"
                                        value={data.allowed_file_types}
                                        onChange={(e) =>
                                            setData(
                                                'allowed_file_types',
                                                e.target.value,
                                            )
                                        }
                                        placeholder=".pdf,.jpg,.jpeg,.png"
                                        className="mt-1 bg-white font-mono text-xs sm:text-sm"
                                    />
                                    <InputError
                                        message={errors.allowed_file_types}
                                        className="mt-1"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 pt-2">
                            <Button
                                type="submit"
                                disabled={processing}
                                className="bg-blue-700 text-white hover:bg-blue-800"
                            >
                                {processing
                                    ? 'Menyimpan...'
                                    : 'Simpan Pengaturan'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
