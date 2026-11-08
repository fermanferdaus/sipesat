import { useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { InputError } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ServiceRequirement } from '@/types/models';

type Props = {
    serviceId: number;
    requirement?: ServiceRequirement;
    onCancel: () => void;
    onSuccess: () => void;
};

export function RequirementCreateForm({
    serviceId,
    requirement,
    onCancel,
    onSuccess,
}: Props) {
    const isEditing = Boolean(requirement);
    const { data, setData, post, put, processing, errors, reset } = useForm({
        label: requirement?.label ?? '',
        description: requirement?.description ?? '',
        requirement_type: requirement?.requirement_type ?? 'document',
        is_required: requirement?.is_required ?? true,
        is_online_upload: requirement?.is_online_upload ?? true,
        is_physical_document: requirement?.is_physical_document ?? false,
        allowed_file_types:
            requirement?.allowed_file_types ?? '.pdf,.jpg,.jpeg,.png',
        max_file_size_kb: requirement?.max_file_size_kb ?? 2048,
        sort_order: requirement?.sort_order ?? 1,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (isEditing && requirement) {
            put(`/admin/persyaratan/${requirement.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    onSuccess();
                },
            });
            return;
        }

        post(`/admin/layanan/${serviceId}/persyaratan`, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onSuccess();
            },
        });
    };

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
            <div className="border-b border-gray-100 pb-3">
                <h2 className="text-sm font-semibold text-gray-900">
                    {isEditing
                        ? 'Edit Persyaratan Berkas'
                        : 'Tambah Persyaratan Berkas'}
                </h2>
                <p className="text-xs text-gray-500">
                    Berikan nama berkas dan kriteria validasi berkas
                </p>
            </div>

            <form onSubmit={submit} className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-4">
                    <div className="sm:col-span-3">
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
                            onChange={(e) => setData('label', e.target.value)}
                            required
                            placeholder="Contoh: Pindaian KTP Asli / Surat Pengantar RT"
                            className="mt-1 text-xs sm:text-sm"
                        />
                        <InputError message={errors.label} className="mt-1" />
                    </div>
                    <div>
                        <Label
                            htmlFor="sort_order"
                            className="text-xs font-semibold text-gray-700"
                        >
                            Urutan Tampil
                        </Label>
                        <Input
                            id="sort_order"
                            type="number"
                            min={1}
                            value={data.sort_order}
                            onChange={(e) =>
                                setData(
                                    'sort_order',
                                    parseInt(e.target.value) || 1,
                                )
                            }
                            className="mt-1 text-xs sm:text-sm"
                        />
                        <InputError
                            message={errors.sort_order}
                            className="mt-1"
                        />
                    </div>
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
                        onChange={(e) => setData('description', e.target.value)}
                        placeholder="Contoh: Pastikan foto dan NIK terbaca jelas tanpa pantulan cahaya..."
                        className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-xs focus:border-blue-700 focus:ring-1 focus:ring-blue-700 focus:outline-none sm:text-sm"
                        rows={2}
                    />
                    <InputError message={errors.description} className="mt-1" />
                </div>

                <div className="space-y-3 rounded-lg border border-gray-100 bg-gray-50/50 p-4">
                    <div className="flex items-center gap-2">
                        <Checkbox
                            id="is_required"
                            checked={data.is_required}
                            onCheckedChange={(checked) =>
                                setData('is_required', Boolean(checked))
                            }
                        />
                        <Label
                            htmlFor="is_required"
                            className="cursor-pointer text-xs font-semibold text-gray-700"
                        >
                            Wajib Dilengkapi Pemohon
                        </Label>
                    </div>

                    <div className="flex items-center gap-2">
                        <Checkbox
                            id="is_online_upload"
                            checked={data.is_online_upload}
                            onCheckedChange={(checked) =>
                                setData('is_online_upload', Boolean(checked))
                            }
                        />
                        <Label
                            htmlFor="is_online_upload"
                            className="cursor-pointer text-xs font-semibold text-gray-700"
                        >
                            Unggah Online (Pemohon mengunggah file saat mengisi
                            formulir)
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
                            Dokumen Fisik (Pemohon wajib membawa berkas fisik
                            asli ke loket)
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
                                Format File Diizinkan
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
                                className="mt-1 text-xs sm:text-sm"
                            />
                            <InputError
                                message={errors.allowed_file_types}
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <Label
                                htmlFor="max_file_size_mb"
                                className="text-xs font-semibold text-gray-700"
                            >
                                Maksimum Ukuran File (MB)
                            </Label>
                            <Input
                                id="max_file_size_mb"
                                type="number"
                                min={1}
                                max={20}
                                value={Math.max(
                                    1,
                                    Math.round(data.max_file_size_kb / 1024),
                                )}
                                onChange={(e) =>
                                    setData(
                                        'max_file_size_kb',
                                        (parseInt(e.target.value) || 2) * 1024,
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
                    <Button type="submit" disabled={processing} size="sm">
                        {processing ? 'Menyimpan...' : 'Simpan Persyaratan'}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                            reset();
                            onCancel();
                        }}
                        size="sm"
                    >
                        Batal
                    </Button>
                </div>
            </form>
        </div>
    );
}
