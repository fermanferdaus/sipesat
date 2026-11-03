import { Head, useForm, usePage } from '@inertiajs/react';
import { Lock, ShieldCheck, User } from 'lucide-react';
import type { FormEvent } from 'react';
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
import type { UserProfile } from '@/types/models';

type Props = {
    profile: UserProfile | null;
};

export default function ProfileEdit({ profile }: Props) {
    const { flash, auth } = usePage().props;

    const { data, setData, patch, processing, errors } = useForm({
        full_name: profile?.full_name ?? '',
        nik: profile?.nik ?? '',
        birth_place: profile?.birth_place ?? '',
        birth_date: profile?.birth_date ?? '',
        gender: profile?.gender ?? '',
        address: profile?.address ?? '',
        phone: profile?.phone ?? '',
    });

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        patch('/profil');
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Profil Saya', href: '/profil' },
            ]}
        >
            <Head title="Profil Saya - SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-1">
                    <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                        Profil Pemohon
                    </h1>
                    <p className="text-xs text-gray-500 sm:text-sm">
                        Lengkapi NIK dan identitas diri Anda untuk memulai
                        permohonan surat kepolisian.
                    </p>
                </div>

                {flash?.message && (
                    <div
                        className={`rounded-lg border p-3.5 text-xs font-medium ${
                            flash.type === 'error'
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : flash.type === 'warning'
                                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                                  : 'border-green-200 bg-green-50 text-green-700'
                        }`}
                    >
                        {flash.message}
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Form Column */}
                    <div className="lg:col-span-2">
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5 rounded-xl border border-gray-200 bg-white p-5 shadow-xs sm:p-6"
                        >
                            <div>
                                <Label
                                    htmlFor="full_name"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Nama Lengkap Sesuai KTP{' '}
                                    <span className="text-red-600">*</span>
                                </Label>
                                <Input
                                    id="full_name"
                                    value={data.full_name}
                                    onChange={(e) =>
                                        setData('full_name', e.target.value)
                                    }
                                    placeholder="Nama lengkap"
                                    className="mt-1 text-xs sm:text-sm"
                                />
                                <InputError
                                    message={errors.full_name}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label
                                    htmlFor="nik"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Nomor Induk Kependudukan (NIK 16 Digit){' '}
                                    <span className="text-red-600">*</span>
                                </Label>
                                <Input
                                    id="nik"
                                    value={data.nik}
                                    onChange={(e) =>
                                        setData(
                                            'nik',
                                            e.target.value.replace(/\D/g, ''),
                                        )
                                    }
                                    maxLength={16}
                                    placeholder="Contoh: 1812010101900001"
                                    className="mt-1 font-mono text-xs sm:text-sm"
                                />
                                <InputError
                                    message={errors.nik}
                                    className="mt-1"
                                />
                                <p className="mt-1.5 flex items-center gap-1 text-[11px] text-gray-500">
                                    <Lock className="h-3 w-3 text-blue-700" />
                                    <span>
                                        NIK Anda tersimpan aman dan hanya
                                        ditampilkan sebagian kepada petugas.
                                    </span>
                                </p>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <Label
                                        htmlFor="birth_place"
                                        className="text-xs font-semibold text-gray-700"
                                    >
                                        Tempat Lahir
                                    </Label>
                                    <Input
                                        id="birth_place"
                                        value={data.birth_place}
                                        onChange={(e) =>
                                            setData(
                                                'birth_place',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Kota / Kabupaten"
                                        className="mt-1 text-xs sm:text-sm"
                                    />
                                    <InputError
                                        message={errors.birth_place}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label
                                        htmlFor="birth_date"
                                        className="text-xs font-semibold text-gray-700"
                                    >
                                        Tanggal Lahir
                                    </Label>
                                    <Input
                                        id="birth_date"
                                        type="date"
                                        value={data.birth_date}
                                        onChange={(e) =>
                                            setData(
                                                'birth_date',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 text-xs sm:text-sm"
                                    />
                                    <InputError
                                        message={errors.birth_date}
                                        className="mt-1"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label
                                    htmlFor="gender"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Jenis Kelamin
                                </Label>
                                <Select
                                    value={data.gender}
                                    onValueChange={(val) =>
                                        setData('gender', val)
                                    }
                                >
                                    <SelectTrigger className="mt-1 text-xs sm:text-sm">
                                        <SelectValue placeholder="Pilih Jenis Kelamin" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="male">
                                            Laki-laki
                                        </SelectItem>
                                        <SelectItem value="female">
                                            Perempuan
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={errors.gender}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label
                                    htmlFor="address"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Alamat Domisili Sesuai KTP
                                </Label>
                                <Input
                                    id="address"
                                    value={data.address}
                                    onChange={(e) =>
                                        setData('address', e.target.value)
                                    }
                                    placeholder="Jalan, RT/RW, Desa/Kelurahan, Kecamatan"
                                    className="mt-1 text-xs sm:text-sm"
                                />
                                <InputError
                                    message={errors.address}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label
                                    htmlFor="phone"
                                    className="text-xs font-semibold text-gray-700"
                                >
                                    Nomor Telepon / WhatsApp Aktif
                                </Label>
                                <Input
                                    id="phone"
                                    value={data.phone}
                                    onChange={(e) =>
                                        setData('phone', e.target.value)
                                    }
                                    placeholder="08xxxxxxxxxx"
                                    className="mt-1 text-xs sm:text-sm"
                                />
                                <InputError
                                    message={errors.phone}
                                    className="mt-1"
                                />
                            </div>

                            <div className="pt-2">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-blue-700 text-white hover:bg-blue-800"
                                >
                                    {processing
                                        ? 'Menyimpan...'
                                        : 'Simpan Pembaruan Profil'}
                                </Button>
                            </div>
                        </form>
                    </div>

                    {/* Sidebar / Info Column */}
                    <div className="space-y-4">
                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                            <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-blue-700" />
                                <h2 className="text-sm font-semibold text-gray-900">
                                    Informasi Akun
                                </h2>
                            </div>
                            <div className="mt-3 space-y-2 text-xs">
                                <div>
                                    <span className="block text-gray-400">
                                        Email Terdaftar
                                    </span>
                                    <span className="font-medium text-gray-800">
                                        {auth?.user?.email}
                                    </span>
                                </div>
                                <div className="border-t border-gray-100 pt-2">
                                    <span className="block text-gray-400">
                                        Peran Sistem
                                    </span>
                                    <span className="font-medium text-gray-800 capitalize">
                                        {auth?.user?.role}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-5 shadow-xs">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-blue-700" />
                                <h2 className="text-sm font-semibold text-blue-900">
                                    Perlindungan Privasi NIK
                                </h2>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-blue-950">
                                Sesuai ketentuan kerahasiaan data kependudukan,
                                NIK hanya ditampilkan sebagian (masking) kepada
                                petugas untuk menjaga kerahasiaan identitas
                                Anda.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
