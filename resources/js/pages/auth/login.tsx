import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { InputError } from '@/components/feedback';
import type { FormEvent } from 'react';

export default function Login() {
    const { flash, name } = usePage().props;

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
    });

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        post('/login');
    }

    return (
        <div className="flex min-h-screen flex-col justify-between bg-gray-50/80 px-4 py-8 antialiased">
            <Head title="Masuk Layanan - SIPESAT" />

            {/* Top Bar with Back Link */}
            <div className="mx-auto w-full max-w-md">
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 transition hover:text-blue-700"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Kembali ke Beranda Publik</span>
                </Link>
            </div>

            {/* Login Card */}
            <div className="mx-auto w-full max-w-md py-6">
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs sm:p-8">
                    {/* Header */}
                    <div className="text-center">
                        <div className="mx-auto flex items-center justify-center gap-3">
                            <img
                                src="/logo-polda-lampung.png"
                                alt="Lambang Polda Lampung"
                                className="h-12 w-auto object-contain drop-shadow-xs"
                            />
                            <img
                                src="/logo-polri.svg"
                                alt="Lambang Polri"
                                className="h-12 w-12 object-contain drop-shadow-xs"
                            />
                        </div>
                        <h1 className="mt-4 text-xl font-bold tracking-tight text-gray-900">
                            Masuk ke {name || 'SIPESAT'}
                        </h1>
                        <p className="mt-1 text-xs text-gray-500">
                            Sistem Informasi Pelayanan Surat Terpadu Polres
                            Tulang Bawang Barat
                        </p>
                    </div>

                    {flash?.message && (
                        <div
                            className={`mt-4 rounded-md border p-3 text-xs ${
                                flash.type === 'error'
                                    ? 'border-red-200 bg-red-50 text-red-700'
                                    : 'border-blue-200 bg-blue-50 text-blue-700'
                            }`}
                        >
                            {flash.message}
                        </div>
                    )}

                    {/* Google OAuth for Masyarakat */}
                    <div className="mt-6">
                        <Button
                            asChild
                            variant="outline"
                            className="h-11 w-full border-gray-300 bg-white hover:bg-gray-50 hover:text-gray-900"
                        >
                            <a
                                href="/auth/google"
                                className="flex items-center justify-center gap-2.5"
                            >
                                <svg
                                    className="h-4 w-4"
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                                        fill="#4285F4"
                                    />
                                    <path
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                        fill="#34A853"
                                    />
                                    <path
                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                        fill="#FBBC05"
                                    />
                                    <path
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                        fill="#EA4335"
                                    />
                                </svg>
                                <span className="font-medium text-gray-700">
                                    Masuk dengan Google (Masyarakat)
                                </span>
                            </a>
                        </Button>
                        <p className="mt-2 text-center text-[11px] text-gray-500">
                            Jalur login resmi bagi masyarakat pemohon surat
                        </p>
                    </div>

                    {/* Divider */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200" />
                        </div>
                        <div className="relative flex justify-center text-xs">
                            <span className="bg-white px-3 font-medium text-gray-400">
                                Atau Login Petugas & Admin
                            </span>
                        </div>
                    </div>

                    {/* Internal Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label
                                htmlFor="email"
                                className="text-xs font-semibold text-gray-700"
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
                                placeholder="petugas@sipesat.test"
                                className="mt-1"
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div>
                            <Label
                                htmlFor="password"
                                className="text-xs font-semibold text-gray-700"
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
                                placeholder="••••••••"
                                className="mt-1"
                            />
                            <InputError message={errors.password} />
                        </div>

                        <Button
                            type="submit"
                            className="h-10 w-full bg-blue-700 text-white hover:bg-blue-800"
                            disabled={processing}
                        >
                            {processing
                                ? 'Memproses...'
                                : 'Masuk sebagai Petugas / Admin'}
                        </Button>
                    </form>

                    <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-gray-100 pt-4 text-[11px] text-gray-500">
                        <ShieldCheck className="h-3.5 w-3.5 text-blue-700" />
                        <span>Data pribadi Anda terlindungi</span>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="mx-auto w-full max-w-md text-center text-xs text-gray-400">
                &copy; {new Date().getFullYear()} SIPESAT — Polres Tulang Bawang
                Barat
            </div>
        </div>
    );
}
