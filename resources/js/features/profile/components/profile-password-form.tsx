import { useForm } from '@inertiajs/react';
import { KeyRound } from 'lucide-react';
import type { FormEvent } from 'react';
import { InputError } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function ProfilePasswordForm() {
    const { data, setData, put, processing, errors, reset } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        put('/profil/password', {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8"
        >
            <div className="border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                    <KeyRound className="h-5 w-5 text-blue-700" />
                    <h2 className="text-base font-bold text-slate-900">
                        Keamanan & Ganti Kata Sandi
                    </h2>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                    Perbarui kata sandi akun personel internal Anda secara
                    berkala
                </p>
            </div>

            <div>
                <Label
                    htmlFor="current_password"
                    className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                >
                    Kata Sandi Saat Ini <span className="text-red-600">*</span>
                </Label>
                <Input
                    id="current_password"
                    type="password"
                    required
                    value={data.current_password}
                    onChange={(e) =>
                        setData('current_password', e.target.value)
                    }
                    placeholder="Masukkan kata sandi saat ini"
                    className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900"
                />
                <InputError
                    message={errors.current_password}
                    className="mt-1.5"
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <Label
                        htmlFor="password"
                        className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                    >
                        Kata Sandi Baru <span className="text-red-600">*</span>
                    </Label>
                    <Input
                        id="password"
                        type="password"
                        required
                        minLength={8}
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder="Minimal 8 karakter"
                        className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900"
                    />
                    <InputError message={errors.password} className="mt-1.5" />
                </div>

                <div>
                    <Label
                        htmlFor="password_confirmation"
                        className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                    >
                        Konfirmasi Kata Sandi Baru{' '}
                        <span className="text-red-600">*</span>
                    </Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        required
                        minLength={8}
                        value={data.password_confirmation}
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                        placeholder="Ulangi kata sandi baru"
                        className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900"
                    />
                    <InputError
                        message={errors.password_confirmation}
                        className="mt-1.5"
                    />
                </div>
            </div>

            <div className="pt-2">
                <Button type="submit" disabled={processing} size="lg">
                    {processing ? 'Menyimpan...' : 'Perbarui Kata Sandi'}
                </Button>
            </div>
        </form>
    );
}
