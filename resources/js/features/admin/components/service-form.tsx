import { Link } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { InputError } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

export type ServiceFormValues = {
    code: string;
    name: string;
    unit: string;
    description: string;
    publication_status: string;
    pickup_instructions: string;
    estimated_duration: string;
    estimated_cost: string;
    fee_amount: string | number;
    source_reference: string;
};

type Props = {
    title: string;
    subtitle: string;
    submitLabel: string;
    data: ServiceFormValues;
    errors: Partial<Record<keyof ServiceFormValues, string>>;
    processing: boolean;
    onChange: <K extends keyof ServiceFormValues>(
        key: K,
        value: ServiceFormValues[K],
    ) => void;
    onSubmit: FormEventHandler;
};

export function ServiceForm({
    title,
    subtitle,
    submitLabel,
    data,
    errors,
    processing,
    onChange,
    onSubmit,
}: Props) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
            <div className="border-b border-gray-100 pb-4">
                <h1 className="text-lg font-bold text-gray-900">{title}</h1>
                <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>
            </div>

            <form onSubmit={onSubmit} className="mt-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <Label
                            htmlFor="code"
                            className="text-xs font-semibold text-gray-700"
                        >
                            Kode Singkat Layanan{' '}
                            <span className="text-red-600">*</span>
                        </Label>
                        <Input
                            id="code"
                            type="text"
                            value={data.code}
                            onChange={(e) =>
                                onChange(
                                    'code',
                                    e.target.value
                                        .toLowerCase()
                                        .replace(/\s+/g, '-'),
                                )
                            }
                            required
                            placeholder="skck"
                            className="mt-1 font-mono text-xs sm:text-sm"
                        />
                        <p className="mt-1 text-[11px] text-gray-400">
                            Huruf kecil tanpa spasi (contoh: skck,
                            izin-keramaian)
                        </p>
                        <InputError message={errors.code} className="mt-1" />
                    </div>

                    <div>
                        <Label
                            htmlFor="publication_status"
                            className="text-xs font-semibold text-gray-700"
                        >
                            Status Publikasi{' '}
                            <span className="text-red-600">*</span>
                        </Label>
                        <Select
                            value={data.publication_status}
                            onValueChange={(val) =>
                                onChange('publication_status', val)
                            }
                        >
                            <SelectTrigger className="mt-1 text-xs sm:text-sm">
                                <SelectValue placeholder="Pilih status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="draft">
                                    Draft (Belum Tampil)
                                </SelectItem>
                                <SelectItem value="active">
                                    Aktif (Tampil Publik)
                                </SelectItem>
                                <SelectItem value="inactive">
                                    Nonaktif
                                </SelectItem>
                            </SelectContent>
                        </Select>
                        <InputError
                            message={errors.publication_status}
                            className="mt-1"
                        />
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <Label
                            htmlFor="name"
                            className="text-xs font-semibold text-gray-700"
                        >
                            Nama Lengkap Surat / Layanan{' '}
                            <span className="text-red-600">*</span>
                        </Label>
                        <Input
                            id="name"
                            type="text"
                            value={data.name}
                            onChange={(e) => onChange('name', e.target.value)}
                            required
                            placeholder="Surat Keterangan Catatan Kepolisian"
                            className="mt-1 text-xs sm:text-sm"
                        />
                        <InputError message={errors.name} className="mt-1" />
                    </div>

                    <div>
                        <Label
                            htmlFor="unit"
                            className="text-xs font-semibold text-gray-700"
                        >
                            Unit Kerja / Satuan Pelaksana
                        </Label>
                        <Input
                            id="unit"
                            type="text"
                            value={data.unit}
                            onChange={(e) => onChange('unit', e.target.value)}
                            placeholder="Satintelkam / SPKT / Satlantas"
                            className="mt-1 text-xs sm:text-sm"
                        />
                        <InputError message={errors.unit} className="mt-1" />
                    </div>
                </div>

                <div>
                    <Label
                        htmlFor="description"
                        className="text-xs font-semibold text-gray-700"
                    >
                        Deskripsi Ringkas Layanan{' '}
                        <span className="text-red-600">*</span>
                    </Label>
                    <textarea
                        id="description"
                        value={data.description}
                        onChange={(e) =>
                            onChange('description', e.target.value)
                        }
                        required
                        placeholder="Deskripsi peruntukan dan kriteria pengajuan..."
                        className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-xs focus:border-blue-700 focus:ring-1 focus:ring-blue-700 focus:outline-none sm:text-sm"
                        rows={3}
                    />
                    <InputError message={errors.description} className="mt-1" />
                </div>

                <div>
                    <Label
                        htmlFor="pickup_instructions"
                        className="text-xs font-semibold text-gray-700"
                    >
                        Petunjuk Pengambilan Fisik di Loket
                    </Label>
                    <textarea
                        id="pickup_instructions"
                        value={data.pickup_instructions}
                        onChange={(e) =>
                            onChange('pickup_instructions', e.target.value)
                        }
                        placeholder="Datang ke loket pelayanan dengan membawa nomor registrasi dan berkas fisik asli..."
                        className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-xs focus:border-blue-700 focus:ring-1 focus:ring-blue-700 focus:outline-none sm:text-sm"
                        rows={3}
                    />
                    <InputError
                        message={errors.pickup_instructions}
                        className="mt-1"
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <Label
                            htmlFor="estimated_duration"
                            className="text-xs font-semibold text-gray-700"
                        >
                            Estimasi Waktu Penyelesaian
                        </Label>
                        <Input
                            id="estimated_duration"
                            type="text"
                            value={data.estimated_duration}
                            onChange={(e) =>
                                onChange('estimated_duration', e.target.value)
                            }
                            placeholder="1-2 Hari Kerja"
                            className="mt-1 text-xs sm:text-sm"
                        />
                        <InputError
                            message={errors.estimated_duration}
                            className="mt-1"
                        />
                    </div>

                    <div>
                        <Label
                            htmlFor="estimated_cost"
                            className="text-xs font-semibold text-gray-700"
                        >
                            Estimasi Biaya / PNBP
                        </Label>
                        <Input
                            id="estimated_cost"
                            type="text"
                            value={data.estimated_cost}
                            onChange={(e) =>
                                onChange('estimated_cost', e.target.value)
                            }
                            placeholder="Rp 30.000 / Gratis"
                            className="mt-1 text-xs sm:text-sm"
                        />
                        <InputError
                            message={errors.estimated_cost}
                            className="mt-1"
                        />
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <Label
                            htmlFor="fee_amount"
                            className="text-xs font-semibold text-gray-700"
                        >
                            Tarif Pembayaran Online Xendit (Rp)
                        </Label>
                        <Input
                            id="fee_amount"
                            type="number"
                            min={0}
                            step={500}
                            value={data.fee_amount}
                            onChange={(e) =>
                                onChange('fee_amount', e.target.value)
                            }
                            placeholder="0 (Gratis)"
                            className="mt-1 text-xs sm:text-sm"
                        />
                        <p className="mt-1 text-[11px] text-gray-500">
                            Isi 0 jika layanan gratis. Jika lebih dari 0,
                            pemohon wajib membayar via Xendit setelah
                            mengajukan.
                        </p>
                        <InputError
                            message={errors.fee_amount}
                            className="mt-1"
                        />
                    </div>

                    <div>
                        <Label
                            htmlFor="source_reference"
                            className="text-xs font-semibold text-gray-700"
                        >
                            Dasar Regulasi / Rujukan Layanan
                        </Label>
                        <Input
                            id="source_reference"
                            type="text"
                            value={data.source_reference}
                            onChange={(e) =>
                                onChange('source_reference', e.target.value)
                            }
                            placeholder="PP No. 76 Tahun 2020 tentang Jenis dan Tarif PNBP"
                            className="mt-1 text-xs sm:text-sm"
                        />
                        <InputError
                            message={errors.source_reference}
                            className="mt-1"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                    <Button type="submit" disabled={processing}>
                        {processing ? 'Menyimpan...' : submitLabel}
                    </Button>
                    <Button asChild variant="outline">
                        <Link href="/admin/layanan">Batal</Link>
                    </Button>
                </div>
            </form>
        </div>
    );
}
