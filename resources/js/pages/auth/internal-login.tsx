import { Head, useForm, usePage } from '@inertiajs/react';
import { Lock, ShieldCheck } from 'lucide-react';
import { FormEventHandler } from 'react';
import { PublicFooter, PublicTopBar } from '@/components/layout';
import { InputError } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
            <Head title="Masuk Portal Internal — SIPESAT Polres Tulang Bawang Barat" />

            <PublicTopBar />

            <main className="flex flex-1 items-center justify-center px-6 py-14 lg:px-16">
                <section className="w-full max-w-xl rounded-3xl border-2 border-blue-700 bg-white p-8 shadow-[8px_8px_0_0_rgba(29,78,216,0.15)] sm:p-10">
                    <div className="flex items-center justify-between">
                        <p className="font-mono text-xs font-bold tracking-[0.2em] text-blue-700 uppercase">
                            Portal Internal
                        </p>
                        <ShieldCheck className="h-5 w-5 text-blue-700" />
                    </div>

                    <div className="mt-6 flex items-center gap-4">
                        <img
                            src="/logo-polri.svg"
                            alt="Lambang Polri"
                            className="h-14 w-14 object-contain"
                        />
                        <div>
                            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                                Masuk SIPESAT
                            </h1>
                            <p className="mt-0.5 font-mono text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                                Petugas & Administrator
                            </p>
                        </div>
                    </div>

                    <p className="mt-5 text-sm leading-relaxed text-slate-600">
                        Satu gerbang login untuk seluruh personel internal
                        Polres Tulang Bawang Barat. Dashboard akan diarahkan
                        otomatis sesuai otorisasi tugas Anda.
                    </p>

                    {flash?.message && (
                        <div
                            className={`mt-5 rounded-lg border p-3 text-xs font-medium ${
                                flash.type === 'error'
                                    ? 'border-red-200 bg-red-50 text-red-700'
                                    : 'border-blue-200 bg-blue-50 text-blue-700'
                            }`}
                        >
                            {flash.message}
                        </div>
                    )}

                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <div>
                            <Label
                                htmlFor="email"
                                className="text-xs font-semibold text-slate-700"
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
                                className="mt-1.5 h-11 border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                            />
                            <InputError
                                message={errors.email}
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <Label
                                htmlFor="password"
                                className="text-xs font-semibold text-slate-700"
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
                                className="mt-1.5 h-11 border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                            />
                            <InputError
                                message={errors.password}
                                className="mt-1"
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={processing}
                            className="mt-6 h-12 w-full rounded-xl bg-blue-700 text-sm font-semibold text-white shadow-[3px_3px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-800 hover:shadow-none"
                        >
                            {processing
                                ? 'Memproses...'
                                : 'Masuk Portal Internal'}
                        </Button>
                    </form>

                    <div className="mt-6 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-[11px] text-slate-500">
                        <Lock className="h-3.5 w-3.5 text-blue-700" />
                        <span>
                            Sesi login internal diawasi dan tercatat pada log
                            audit resmi
                        </span>
                    </div>
                </section>
            </main>

            <PublicFooter />
        </div>
    );
}
