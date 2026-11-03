import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { FormEventHandler } from 'react';
import AppLayout from '@/layouts/app-layout';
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
import { InputError } from '@/components/feedback/input-error';

export default function AdminCreateService() {
    const { flash } = usePage().props;

    const { data, setData, post, processing, errors } = useForm({
        code: '',
        name: '',
        unit: '',
        description: '',
        publication_status: 'draft',
        pickup_instructions: '',
        estimated_duration: '',
        estimated_cost: '',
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
                {/* Back Link */}
                <div className="flex items-center gap-2">
                    <Link
                        href="/admin/layanan"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-blue-700"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Kembali ke Daftar Layanan</span>
                    </Link>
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
                    <div className="border-b border-gray-100 pb-4">
                        <h1 className="text-lg font-bold text-gray-900">
                            Tambah Layanan Kepolisian
                        </h1>
                        <p className="mt-0.5 text-xs text-gray-500">
                            Daftarkan jenis surat baru yang dapat diajukan
                            secara daring oleh masyarakat
                        </p>
                    </div>

                    <form onSubmit={submit} className="mt-6 space-y-5">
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
                                        setData(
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
                                <InputError
                                    message={errors.code}
                                    className="mt-1"
                                />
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
                                        setData('publication_status', val)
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
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    required
                                    placeholder="Surat Keterangan Catatan Kepolisian"
                                    className="mt-1 text-xs sm:text-sm"
                                />
                                <InputError
                                    message={errors.name}
                                    className="mt-1"
                                />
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
                                    onChange={(e) =>
                                        setData('unit', e.target.value)
                                    }
                                    placeholder="Satintelkam / SPKT / Satlantas"
                                    className="mt-1 text-xs sm:text-sm"
                                />
                                <InputError
                                    message={errors.unit}
                                    className="mt-1"
                                />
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
                                    setData('description', e.target.value)
                                }
                                required
                                placeholder="Deskripsi peruntukan dan kriteria pengajuan..."
                                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-xs focus:border-blue-700 focus:ring-1 focus:ring-blue-700 focus:outline-none sm:text-sm"
                                rows={3}
                            />
                            <InputError
                                message={errors.description}
                                className="mt-1"
                            />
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
                                    setData(
                                        'pickup_instructions',
                                        e.target.value,
                                    )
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
                                        setData(
                                            'estimated_duration',
                                            e.target.value,
                                        )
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
                                        setData(
                                            'estimated_cost',
                                            e.target.value,
                                        )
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
                                    setData('source_reference', e.target.value)
                                }
                                placeholder="PP No. 76 Tahun 2020 tentang Jenis dan Tarif PNBP"
                                className="mt-1 text-xs sm:text-sm"
                            />
                            <InputError
                                message={errors.source_reference}
                                className="mt-1"
                            />
                        </div>

                        <div className="flex items-center gap-3 pt-2">
                            <Button
                                type="submit"
                                disabled={processing}
                                className="bg-blue-700 text-white hover:bg-blue-800"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Layanan'}
                            </Button>
                            <Button asChild variant="outline">
                                <Link href="/admin/layanan">Batal</Link>
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
