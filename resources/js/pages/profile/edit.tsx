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

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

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
            <Head title="Profil Saya — SIPESAT" />

            <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
                {/* Hero Blue Banner */}
                <div className="relative overflow-hidden rounded-2xl bg-blue-600 p-6 text-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                    <div
                        aria-hidden
                        className="absolute inset-0"
                        style={{ backgroundImage: gridPattern }}
                    />
                    <div className="relative">
                        <p className="font-mono text-xs font-bold tracking-[0.2em] text-blue-200 uppercase">
                            Identitas Pemohon
                        </p>
                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                            Profil Saya
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100">
                            Lengkapi NIK dan data diri kependudukan Anda untuk
                            memulai permohonan surat kepolisian resmi.
                        </p>
                    </div>
                </div>

                {flash?.message && (
                    <div
                        className={`rounded-2xl border p-4 text-xs font-semibold ${
                            flash.type === 'error'
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : flash.type === 'warning'
                                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                                  : 'border-blue-200 bg-blue-50 text-blue-700'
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
                            className="space-y-6 rounded-2xl border border-l-4 border-slate-200 border-l-blue-600 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8"
                        >
                            <div className="border-b border-slate-100 pb-4">
                                <h2 className="text-base font-bold text-slate-900">
                                    Data Pribadi Sesuai KTP
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Pastikan nama dan NIK sesuai dengan dokumen
                                    asli
                                </p>
                            </div>

                            <div>
                                <Label
                                    htmlFor="full_name"
                                    className="text-xs font-bold tracking-wider text-slate-700 uppercase"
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
                                    className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                                />
                                <InputError
                                    message={errors.full_name}
                                    className="mt-1.5"
                                />
                            </div>

                            <div>
                                <Label
                                    htmlFor="nik"
                                    className="text-xs font-bold tracking-wider text-slate-700 uppercase"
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
                                    className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white font-mono text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                                />
                                <InputError
                                    message={errors.nik}
                                    className="mt-1.5"
                                />
                                <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                                    <Lock className="h-3.5 w-3.5 text-blue-700" />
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
                                        className="text-xs font-bold tracking-wider text-slate-700 uppercase"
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
                                        className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                                    />
                                    <InputError
                                        message={errors.birth_place}
                                        className="mt-1.5"
                                    />
                                </div>
                                <div>
                                    <Label
                                        htmlFor="birth_date"
                                        className="text-xs font-bold tracking-wider text-slate-700 uppercase"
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
                                        className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                                    />
                                    <InputError
                                        message={errors.birth_date}
                                        className="mt-1.5"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label
                                    htmlFor="gender"
                                    className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                                >
                                    Jenis Kelamin
                                </Label>
                                <Select
                                    value={data.gender}
                                    onValueChange={(val) =>
                                        setData('gender', val)
                                    }
                                >
                                    <SelectTrigger className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 focus-visible:border-blue-700 focus-visible:ring-blue-600">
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
                                    className="mt-1.5"
                                />
                            </div>

                            <div>
                                <Label
                                    htmlFor="address"
                                    className="text-xs font-bold tracking-wider text-slate-700 uppercase"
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
                                    className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                                />
                                <InputError
                                    message={errors.address}
                                    className="mt-1.5"
                                />
                            </div>

                            <div>
                                <Label
                                    htmlFor="phone"
                                    className="text-xs font-bold tracking-wider text-slate-700 uppercase"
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
                                    className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                                />
                                <InputError
                                    message={errors.phone}
                                    className="mt-1.5"
                                />
                            </div>

                            <div className="pt-2">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="h-11 rounded-full bg-blue-600 px-8 text-sm font-semibold text-white shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                                >
                                    {processing
                                        ? 'Menyimpan...'
                                        : 'Simpan Pembaruan Profil'}
                                </Button>
                            </div>
                        </form>
                    </div>

                    {/* Sidebar / Info Column */}
                    <div className="space-y-5">
                        <div className="rounded-2xl border-2 border-blue-700 bg-blue-50/60 p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                            <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-blue-700" />
                                <h2 className="text-sm font-bold text-blue-900">
                                    Informasi Akun
                                </h2>
                            </div>
                            <div className="mt-4 space-y-3 text-xs">
                                <div>
                                    <span className="block font-medium text-slate-500">
                                        Email Terdaftar
                                    </span>
                                    <span className="font-mono font-bold text-slate-900">
                                        {auth?.user?.email}
                                    </span>
                                </div>
                                <div className="border-t border-blue-100 pt-3">
                                    <span className="block font-medium text-slate-500">
                                        Peran Sistem
                                    </span>
                                    <span className="font-mono text-xs font-bold tracking-wider text-blue-700 uppercase">
                                        {auth?.user?.role}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-blue-700" />
                                <h2 className="text-sm font-bold text-slate-900">
                                    Perlindungan Privasi NIK
                                </h2>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-slate-600">
                                Sesuai ketentuan kerahasiaan data kependudukan,
                                NIK Anda disimpan terenkripsi dan hanya
                                ditampilkan sebagian (masking) kepada petugas
                                loket.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
