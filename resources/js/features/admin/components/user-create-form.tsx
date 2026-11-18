import { useForm } from '@inertiajs/react';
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

type Props = {
    onCancel: () => void;
    onSuccess: () => void;
};

export function UserCreateForm({ onCancel, onSuccess }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        role: 'petugas',
    });

    const submitCreate: FormEventHandler = (e) => {
        e.preventDefault();
        post('/admin/pengguna', {
            onSuccess: () => {
                reset();
                onSuccess();
            },
        });
    };

    return (
        <form
            onSubmit={submitCreate}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-7"
        >
            <div className="border-b border-gray-100 pb-3">
                <h2 className="text-sm font-bold text-gray-900">
                    Tambah Akun Personel Internal (Petugas / Admin)
                </h2>
                <p className="text-xs text-gray-500">
                    Akun masyarakat otomatis terdaftar saat warga masuk
                    menggunakan akun Google. Gunakan formulir ini khusus untuk
                    membuat akun petugas loket atau administrator.
                </p>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-gray-700">
                        Nama Lengkap Personel *
                    </Label>
                    <Input
                        required
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder="Contoh: Bripka Budi Santoso"
                    />
                    <InputError message={errors.name} />
                </div>

                <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-gray-700">
                        Email Dinas / Login *
                    </Label>
                    <Input
                        type="email"
                        required
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="petugas@sipesat.polri.go.id"
                    />
                    <InputError message={errors.email} />
                </div>

                <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-gray-700">
                        Kata Sandi Awal (Min. 8 Karakter) *
                    </Label>
                    <Input
                        type="password"
                        required
                        minLength={8}
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder="Minimal 8 karakter"
                    />
                    <InputError message={errors.password} />
                </div>

                <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-gray-700">
                        Peran Akun *
                    </Label>
                    <Select
                        value={data.role}
                        onValueChange={(val) => setData('role', val)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Pilih Peran" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="petugas">
                                Petugas Pelayanan Loket
                            </SelectItem>
                            <SelectItem value="admin">
                                Administrator Sistem
                            </SelectItem>
                        </SelectContent>
                    </Select>
                    <InputError message={errors.role} />
                </div>
            </div>

            <div className="mt-4 flex items-center gap-2.5 border-t border-gray-100 pt-4">
                <Button type="submit" disabled={processing}>
                    {processing ? 'Menyimpan...' : 'Simpan Akun'}
                </Button>
                <Button type="button" variant="outline" onClick={onCancel}>
                    Batal
                </Button>
            </div>
        </form>
    );
}
