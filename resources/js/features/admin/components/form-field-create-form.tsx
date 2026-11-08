import { useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { InputError } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { ServiceFormField } from '@/types/models';

type Props = {
    serviceId: number;
    formField?: ServiceFormField;
    onCancel: () => void;
    onSuccess: () => void;
};

export function FormFieldCreateForm({
    serviceId,
    formField,
    onCancel,
    onSuccess,
}: Props) {
    const isEditing = Boolean(formField);
    const initialOptions = Array.isArray(formField?.options)
        ? formField.options.join(', ')
        : '';

    const { data, setData, post, put, processing, errors, reset } = useForm({
        field_key: formField?.field_key ?? '',
        label: formField?.label ?? '',
        field_type: formField?.field_type ?? 'text',
        options: initialOptions,
        placeholder: formField?.placeholder ?? '',
        help_text: formField?.help_text ?? '',
        is_required: formField?.is_required ?? true,
        sort_order: formField?.sort_order ?? 1,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (isEditing && formField) {
            put(`/admin/form-fields/${formField.id}`, {
                preserveScroll: true,
                onSuccess: () => onSuccess(),
            });
            return;
        }

        post(`/admin/layanan/${serviceId}/form-fields`, {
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
                        ? 'Edit Kolom Formulir Dinamis'
                        : 'Tambah Kolom Formulir Dinamis'}
                </h2>
                <p className="text-xs text-gray-500">
                    Konfigurasi pertanyaan khusus yang wajib diisi pemohon saat
                    pengajuan surat
                </p>
            </div>

            <form onSubmit={submit} className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                        <Label
                            htmlFor="field_label"
                            className="text-xs font-semibold text-gray-700"
                        >
                            Pertanyaan / Nama Isian{' '}
                            <span className="text-red-600">*</span>
                        </Label>
                        <Input
                            id="field_label"
                            value={data.label}
                            onChange={(e) => {
                                const nextLabel = e.target.value;
                                setData((prev) => ({
                                    ...prev,
                                    label: nextLabel,
                                    field_key: isEditing
                                        ? prev.field_key
                                        : nextLabel
                                              .toLowerCase()
                                              .replace(/[^a-z0-9]+/g, '_')
                                              .replace(/^_+|_+$/g, ''),
                                }));
                            }}
                            required
                            placeholder="Contoh: Instansi / Perusahaan Tujuan"
                            className="mt-1 text-xs sm:text-sm"
                        />
                        <InputError message={errors.label} className="mt-1" />
                    </div>

                    <div>
                        <Label
                            htmlFor="field_sort_order"
                            className="text-xs font-semibold text-gray-700"
                        >
                            Urutan Tampil
                        </Label>
                        <Input
                            id="field_sort_order"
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
                        htmlFor="field_type"
                        className="text-xs font-semibold text-gray-700"
                    >
                        Jenis Jawaban <span className="text-red-600">*</span>
                    </Label>
                    <Select
                        value={data.field_type}
                        onValueChange={(val) => setData('field_type', val)}
                    >
                        <SelectTrigger className="mt-1 text-xs sm:text-sm">
                            <SelectValue placeholder="Pilih Jenis Jawaban" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="text">Teks Singkat</SelectItem>
                            <SelectItem value="textarea">
                                Teks Panjang / Uraian
                            </SelectItem>
                            <SelectItem value="select">
                                Pilihan Daftar
                            </SelectItem>
                            <SelectItem value="number">Angka</SelectItem>
                            <SelectItem value="date">Tanggal</SelectItem>
                            <SelectItem value="checkbox">
                                Kotak Centang
                            </SelectItem>
                        </SelectContent>
                    </Select>
                    <InputError message={errors.field_type} className="mt-1" />
                </div>

                {data.field_type === 'select' && (
                    <div>
                        <Label
                            htmlFor="field_options"
                            className="text-xs font-semibold text-gray-700"
                        >
                            Daftar Pilihan (Pisahkan dengan koma){' '}
                            <span className="text-red-600">*</span>
                        </Label>
                        <Input
                            id="field_options"
                            value={data.options}
                            onChange={(e) => setData('options', e.target.value)}
                            required
                            placeholder="Melamar Pekerjaan, Pendaftaran CPNS, Keperluan Lainnya"
                            className="mt-1 text-xs sm:text-sm"
                        />
                        <InputError message={errors.options} className="mt-1" />
                    </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <Label
                            htmlFor="field_placeholder"
                            className="text-xs font-semibold text-gray-700"
                        >
                            Contoh Isian
                        </Label>
                        <Input
                            id="field_placeholder"
                            value={data.placeholder}
                            onChange={(e) =>
                                setData('placeholder', e.target.value)
                            }
                            placeholder="Contoh: PT Telkom Indonesia"
                            className="mt-1 text-xs sm:text-sm"
                        />
                        <InputError
                            message={errors.placeholder}
                            className="mt-1"
                        />
                    </div>

                    <div>
                        <Label
                            htmlFor="field_help"
                            className="text-xs font-semibold text-gray-700"
                        >
                            Petunjuk Pengisian
                        </Label>
                        <Input
                            id="field_help"
                            value={data.help_text}
                            onChange={(e) =>
                                setData('help_text', e.target.value)
                            }
                            placeholder="Petunjuk singkat pengisian kolom..."
                            className="mt-1 text-xs sm:text-sm"
                        />
                        <InputError
                            message={errors.help_text}
                            className="mt-1"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-gray-100 bg-gray-50/50 p-3.5">
                    <Checkbox
                        id="field_is_required"
                        checked={data.is_required}
                        onCheckedChange={(checked) =>
                            setData('is_required', Boolean(checked))
                        }
                    />
                    <Label
                        htmlFor="field_is_required"
                        className="cursor-pointer text-xs font-semibold text-gray-700"
                    >
                        Wajib Diisi Pemohon
                    </Label>
                </div>

                <div className="flex items-center gap-2 pt-2">
                    <Button type="submit" disabled={processing} size="sm">
                        {processing ? 'Menyimpan...' : 'Simpan Kolom Formulir'}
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
