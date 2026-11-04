import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Lock } from 'lucide-react';
import { FormEventHandler } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { InputError } from '@/components/feedback';
import AppLogoIcon from '@/components/layout/app-logo-icon';

export default function InternalLogin() {
    const { flash, errors } = usePage().props as unknown as {
        flash?: { message?: string; type?: 'error' | 'success' };
        errors: Record<string, string>;
    };

    const { data, setData, post, processing } = useForm({
        email: '',
        password: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <div className="flex min-h-screen flex-col bg-slate-950 text-white antialiased">
            <Head title="Login Internal — SIPESAT Polres Tulang Bawang Barat" />

            <main className="flex flex-1 flex-col justify-center px-6 py-14">
                <div className="mx-auto w-full max-w-md">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.15em] text-slate-400 uppercase transition-colors hover:text-white"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Kembali ke Beranda
                    </Link>

                    <div className="mt-8 rounded-3xl border border-white/10 bg-slate-900 p-8 shadow-[8px_8px_0_0_#1e3a8a] sm:p-10">
                        <div className="flex items-center gap-3">
                            <AppLogoIcon className="h-11 w-11" />
                            <div>
                                <p className="font-mono text-[11px] font-bold tracking-[0.2em] text-blue-400 uppercase">
                                    Portal Internal
                                </p>
                                <h1 className="text-xl font-bold tracking-tight">
                                    SIPESAT Petugas & Admin
                                </h1>
                            </div>
                        </div>

                        <p className="mt-4 text-xs leading-relaxed text-slate-400">
                            Satu gerbang login untuk seluruh personel internal
                            Polres Tulang Bawang Barat. Dashboard akan diarahkan
                            otomatis sesuai role Anda.
                        </p>

                        {flash?.message && (
                            <div
                                className={`mt-5 rounded-lg border p-3 text-xs font-medium ${
                                    flash.type === 'error'
                                        ? 'border-red-500/40 bg-red-500/10 text-red-300'
                                        : 'border-blue-500/40 bg-blue-500/10 text-blue-300'
                                }`}
                            >
                                {flash.message}
                            </div>
                        )}

                        <form onSubmit={submit} className="mt-6 space-y-4">
                            <div>
                                <Label
                                    htmlFor="email"
                                    className="text-xs font-semibold text-slate-300"
                                >
                                    Email Internal
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) =>
                                        setData('email', e.target.value)
                                    }
                                    autoComplete="email"
                                    required
                                    placeholder="nama@polri.go.id"
                                    className="mt-1 border-white/10 bg-slate-950 text-white placeholder:text-slate-600 focus-visible:ring-blue-600"
                                />
                                <InputError
                                    message={errors.email}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label
                                    htmlFor="password"
                                    className="text-xs font-semibold text-slate-300"
                                >
                                    Kata Sandi
                                </Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={data.password}
                                    onChange={(e) =>
                                        setData('password', e.target.value)
                                    }
                                    autoComplete="current-password"
                                    required
                                    placeholder="••••••••"
                                    className="mt-1 border-white/10 bg-slate-950 text-white placeholder:text-slate-600 focus-visible:ring-blue-600"
                                />
                                <InputError
                                    message={errors.password}
                                    className="mt-1"
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="h-11 w-full bg-blue-700 text-sm font-semibold text-white hover:bg-blue-800"
                            >
                                {processing
                                    ? 'Memproses...'
                                    : 'Masuk Portal Internal'}
                            </Button>
                        </form>

                        <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-white/10 pt-4 text-[11px] text-slate-500">
                            <Lock className="h-3.5 w-3.5 text-blue-600" />
                            <span>
                                Seluruh sesi login internal tercatat pada log
                                audit resmi
                            </span>
                        </div>
                    </div>

                    <p className="mt-6 text-center text-[11px] text-slate-600">
                        Hak akses dibatasi otomatis sesuai otorisasi role
                        personel.
                    </p>
                </div>
            </main>
        </div>
    );
}
