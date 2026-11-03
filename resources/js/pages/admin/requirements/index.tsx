import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, FileUp, PlusCircle, Trash2 } from 'lucide-react';
import { FormEventHandler, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { InputError } from '@/components/feedback/input-error';
import type { Service, ServiceRequirement } from '@/types/models';

type Props = {
    service: Service;
    requirements: ServiceRequirement[];
};

export default function AdminRequirementsIndex({
    service,
    requirements,
}: Props) {
    const [isAdding, setIsAdding] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        label: '',
        description: '',
        requirement_type: 'document',
        is_required: true,
        is_online_upload: true,
        is_physical_document: false,
        allowed_file_types: '.pdf,.jpg,.jpeg,.png',
        max_file_size_kb: 2048,
    });

    const handleDelete = (id: number) => {
        if (confirm('Apakah Anda yakin ingin menghapus persyaratan ini?')) {
            router.delete(`/admin/persyaratan/${id}`, {
                preserveScroll: true,
            });
        }
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(`/admin/layanan/${service.id}/persyaratan`, {
            onSuccess: () => {
                setIsAdding(false);
                reset();
            },
        });
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin', href: '/admin/dashboard' },
                { title: 'Kelola Layanan', href: '/admin/layanan' },
                { title: service.name, href: `/admin/layanan/${service.id}` },
                {
                    title: 'Persyaratan',
                    href: `/admin/layanan/${service.id}/persyaratan`,
                },
            ]}
        >
            <Head title={`Persyaratan Berkas ${service.name} - SIPESAT`} />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                {/* Back Link */}
                <div className="flex items-center gap-2">
                    <Link
                        href={`/admin/layanan/${service.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-blue-700"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Kembali ke Detail Layanan</span>
                    </Link>
                </div>

                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                                Kelola Persyaratan: {service.name}
                            </h1>
                            <Badge
                                variant="outline"
                                className="border-blue-200 bg-blue-50 font-mono text-xs text-blue-700"
                            >
                                {service.code.toUpperCase()}
                            </Badge>
                        </div>
                        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                            Atur dokumen digital yang wajib diunggah pemohon dan
                            berkas fisik yang harus diserahkan saat pengambilan.
                        </p>
                    </div>

                    {!isAdding && (
                        <Button
                            onClick={() => setIsAdding(true)}
                            size="sm"
                            className="gap-1.5 bg-blue-700 text-white hover:bg-blue-800"
                        >
                            <PlusCircle className="h-4 w-4" />
                            <span>Tambah Syarat Baru</span>
                        </Button>
                    )}
                </div>

                {/* Add Requirement Form */}
                {isAdding && (
                    <div className="rounded-xl border border-blue-200 bg-white p-5 shadow-xs">
                        <div className="border-b border-gray-100 pb-3">
                            <h2 className="text-sm font-semibold text-gray-900">
                                Tambah Persyaratan Berkas
                            </h2>
                            <p className="text-xs text-gray-500">
                                Berikan nama berkas dan kriteria validasi berkas
                            </p>
                        </div>

                        <form onSubmit={submit} className="mt-4 space-y-4">
                            <div>
                                <Label
                                    htmlFor="label"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Nama / Label Dokumen{' '}
                                    <span className="text-red-600">*</span>
                                </Label>
                                <Input
                                    id="label"
                                    value={data.label}
                                    onChange={(e) =>
                                        setData('label', e.target.value)
                                    }
                                    required
                                    placeholder="Contoh: Pindaian KTP Asli / Surat Pengantar RT"
                                    className="mt-1 text-xs sm:text-sm"
                                />
                                <InputError
                                    message={errors.label}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label
                                    htmlFor="description"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Instruksi / Keterangan Tambahan
                                </Label>
                                <textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    placeholder="Contoh: Pastikan foto dan NIK terbaca jelas tanpa pantulan cahaya..."
                                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-xs focus:border-blue-700 focus:ring-1 focus:ring-blue-700 focus:outline-none sm:text-sm"
                                    rows={2}
                                />
                                <InputError
                                    message={errors.description}
                                    className="mt-1"
                                />
                            </div>

                            <div className="space-y-3 rounded-lg border border-gray-100 bg-gray-50/50 p-4">
                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="is_required"
                                        checked={data.is_required}
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'is_required',
                                                Boolean(checked),
                                            )
                                        }
                                    />
                                    <Label
                                        htmlFor="is_required"
                                        className="cursor-pointer text-xs font-semibold text-gray-700"
                                    >
                                        Wajib Diunggah (Mandatory)
                                    </Label>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="is_online_upload"
                                        checked={data.is_online_upload}
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'is_online_upload',
                                                Boolean(checked),
                                            )
                                        }
                                    />
                                    <Label
                                        htmlFor="is_online_upload"
                                        className="cursor-pointer text-xs font-semibold text-gray-700"
                                    >
                                        Unggah Online (Pemohon upload file
                                        digital saat isi form)
                                    </Label>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="is_physical_document"
                                        checked={data.is_physical_document}
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'is_physical_document',
                                                Boolean(checked),
                                            )
                                        }
                                    />
                                    <Label
                                        htmlFor="is_physical_document"
                                        className="cursor-pointer text-xs font-semibold text-gray-700"
                                    >
                                        Dokumen Fisik (Pemohon wajib membawa
                                        berkas fisik asli ke loket)
                                    </Label>
                                </div>
                            </div>

                            {data.is_online_upload && (
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <Label
                                            htmlFor="allowed_file_types"
                                            className="text-xs font-semibold text-gray-700"
                                        >
                                            Ekstensi / Tipe File Diizinkan
                                        </Label>
                                        <Input
                                            id="allowed_file_types"
                                            value={data.allowed_file_types}
                                            onChange={(e) =>
                                                setData(
                                                    'allowed_file_types',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder=".pdf,.jpg,.jpeg,.png"
                                            className="mt-1 font-mono text-xs sm:text-sm"
                                        />
                                        <InputError
                                            message={errors.allowed_file_types}
                                            className="mt-1"
                                        />
                                    </div>

                                    <div>
                                        <Label
                                            htmlFor="max_file_size_kb"
                                            className="text-xs font-semibold text-gray-700"
                                        >
                                            Maksimum Ukuran File (KB)
                                        </Label>
                                        <Input
                                            id="max_file_size_kb"
                                            type="number"
                                            value={data.max_file_size_kb}
                                            onChange={(e) =>
                                                setData(
                                                    'max_file_size_kb',
                                                    parseInt(e.target.value) ||
                                                        2048,
                                                )
                                            }
                                            className="mt-1 text-xs sm:text-sm"
                                        />
                                        <InputError
                                            message={errors.max_file_size_kb}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center gap-2 pt-2">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    size="sm"
                                    className="bg-blue-700 text-white hover:bg-blue-800"
                                >
                                    {processing
                                        ? 'Menyimpan...'
                                        : 'Simpan Persyaratan'}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setIsAdding(false);
                                        reset();
                                    }}
                                    size="sm"
                                >
                                    Batal
                                </Button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Requirements List */}
                {requirements.length === 0 ? (
                    <div className="rounded-xl border border-gray-200 bg-white py-16 text-center shadow-xs">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                            <FileUp className="h-6 w-6" />
                        </div>
                        <h3 className="mt-3 text-sm font-semibold text-gray-900">
                            Belum ada persyaratan terdaftar
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                            Tambahkan persyaratan agar pemohon mengetahui berkas
                            apa saja yang wajib disiapkan.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {requirements.map((req) => (
                            <div
                                key={req.id}
                                className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-xs transition hover:border-blue-200 sm:flex-row sm:items-center"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-sm font-semibold text-gray-900">
                                            {req.label}
                                        </span>
                                        {req.is_required ? (
                                            <Badge
                                                variant="outline"
                                                className="border-red-200 bg-red-50 text-[10px] text-red-700"
                                            >
                                                Wajib
                                            </Badge>
                                        ) : (
                                            <Badge
                                                variant="secondary"
                                                className="text-[10px]"
                                            >
                                                Opsional
                                            </Badge>
                                        )}
                                        {req.is_online_upload && (
                                            <Badge
                                                variant="outline"
                                                className="border-blue-200 bg-blue-50 text-[10px] text-blue-700"
                                            >
                                                Upload Online
                                            </Badge>
                                        )}
                                        {req.is_physical_document && (
                                            <Badge
                                                variant="outline"
                                                className="border-green-200 bg-green-50 text-[10px] text-green-700"
                                            >
                                                Dokumen Fisik
                                            </Badge>
                                        )}
                                    </div>

                                    {req.description && (
                                        <p className="mt-1 text-xs text-gray-600">
                                            {req.description}
                                        </p>
                                    )}

                                    <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-gray-400">
                                        {req.allowed_file_types && (
                                            <span>
                                                Format: {req.allowed_file_types}
                                            </span>
                                        )}
                                        {req.max_file_size_kb && (
                                            <span>
                                                Maks:{' '}
                                                {Math.round(
                                                    req.max_file_size_kb / 1024,
                                                )}{' '}
                                                MB
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center">
                                    <Button
                                        onClick={() => handleDelete(req.id)}
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 gap-1 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        <span>Hapus</span>
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
