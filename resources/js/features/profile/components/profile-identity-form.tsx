import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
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
import type { UserProfile } from '@/types/models';

type Props = {
    profile: UserProfile | null;
};

export function ProfileIdentityForm({ profile }: Props) {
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
        <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8"
        >
            <div className="border-b border-slate-100 pb-4">
                <h2 className="text-base font-bold text-slate-900">
                    Data Pribadi Sesuai KTP
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                    Pastikan nama dan NIK sesuai dengan dokumen asli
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
                    onChange={(e) => setData('full_name', e.target.value)}
                    placeholder="Nama lengkap"
                    className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                />
                <InputError message={errors.full_name} className="mt-1.5" />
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
                        setData('nik', e.target.value.replace(/\D/g, ''))
                    }
                    maxLength={16}
                    placeholder="Contoh: 1812010101900001"
                    className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white font-mono text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                />
                <InputError message={errors.nik} className="mt-1.5" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <Label
                        htmlFor="birth_place"
                        className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                    >
                        Tempat Lahir <span className="text-red-600">*</span>
                    </Label>
                    <Input
                        id="birth_place"
                        required
                        value={data.birth_place}
                        onChange={(e) => setData('birth_place', e.target.value)}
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
                        Tanggal Lahir <span className="text-red-600">*</span>
                    </Label>
                    <Input
                        id="birth_date"
                        type="date"
                        required
                        value={data.birth_date}
                        onChange={(e) => setData('birth_date', e.target.value)}
                        className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                    />
                    <InputError
                        message={errors.birth_date}
                        className="mt-1.5"
                    />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <Label
                        htmlFor="gender"
                        className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                    >
                        Jenis Kelamin <span className="text-red-600">*</span>
                    </Label>
                    <Select
                        value={data.gender}
                        onValueChange={(val) => setData('gender', val)}
                    >
                        <SelectTrigger
                            style={{ height: '2.75rem' }}
                            className="mt-1.5 h-11 w-full rounded-xl border-slate-300 bg-white px-4 text-sm text-slate-900 focus-visible:border-blue-700 focus-visible:ring-blue-600 data-[size=default]:h-11 [&_svg]:size-4"
                        >
                            <SelectValue placeholder="Pilih Jenis Kelamin" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="male">Laki-laki</SelectItem>
                            <SelectItem value="female">Perempuan</SelectItem>
                        </SelectContent>
                    </Select>
                    <InputError message={errors.gender} className="mt-1.5" />
                </div>

                <div>
                    <Label
                        htmlFor="phone"
                        className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                    >
                        Nomor Telepon / WhatsApp Aktif{' '}
                        <span className="text-red-600">*</span>
                    </Label>
                    <Input
                        id="phone"
                        type="tel"
                        required
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                    />
                    <InputError message={errors.phone} className="mt-1.5" />
                </div>
            </div>

            <div>
                <Label
                    htmlFor="address"
                    className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                >
                    Alamat Domisili Sesuai KTP{' '}
                    <span className="text-red-600">*</span>
                </Label>
                <textarea
                    id="address"
                    required
                    value={data.address}
                    onChange={(e) => setData('address', e.target.value)}
                    placeholder="Jalan, RT/RW, Desa/Kelurahan, Kecamatan"
                    rows={4}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-1 focus:ring-blue-700 focus:outline-none"
                />
                <InputError message={errors.address} className="mt-1.5" />
            </div>

            <div className="pt-2">
                <Button type="submit" disabled={processing} size="lg">
                    {processing ? 'Menyimpan...' : 'Simpan Pembaruan Profil'}
                </Button>
            </div>
        </form>
    );
}
