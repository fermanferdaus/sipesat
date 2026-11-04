import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Lock,
    ShieldCheck,
    Smartphone,
    UserRound,
} from 'lucide-react';
import { PublicFooter, PublicTopBar } from '@/components/layout';
import { Button } from '@/components/ui/button';

export default function Login() {
    const { flash } = usePage().props;

    return (
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
            <Head title="Masuk SIPESAT — Polres Tulang Bawang Barat" />

            <PublicTopBar />

            <main className="flex-1 px-6 py-14 lg:px-16">
                <div className="mx-auto w-full max-w-6xl">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.15em] text-slate-500 uppercase transition-colors hover:text-blue-700"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Kembali ke Beranda
                    </Link>

                    <div className="mt-6 grid gap-8 lg:grid-cols-2">
                        {/* Jalur Masyarakat */}
                        <section className="flex flex-col rounded-3xl border-2 border-blue-700 bg-white p-8 shadow-[8px_8px_0_0_rgba(29,78,216,0.15)] sm:p-10">
                            <div className="flex items-center justify-between">
                                <p className="font-mono text-xs font-bold tracking-[0.2em] text-blue-700 uppercase">
                                    Jalur 1 — Masyarakat
                                </p>
                                <UserRound className="h-5 w-5 text-blue-700" />
                            </div>

                            <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
                                Masuk Pengajuan Surat
                            </h1>
                            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                                Login resmi bagi warga masyarakat pemohon surat
                                kepolisian. Gunakan Akun Google Anda untuk satu
                                langkah mendaftar dan masuk ke dashboard
                                pengajuan.
                            </p>

                            <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-sm text-slate-600">
                                <p className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 shrink-0 text-blue-700" />
                                    Membuat pengajuan surat secara daring
                                </p>
                                <p className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 shrink-0 text-blue-700" />
                                    Mengunggah berkas persyaratan dari rumah
                                </p>
                                <p className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 shrink-0 text-blue-700" />
                                    Memantau status verifikasi secara langsung
                                </p>
                            </div>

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

                            <div className="mt-auto pt-7">
                                <Button
                                    asChild
                                    size="lg"
                                    variant="outline"
                                    className="h-12 w-full border-2 border-slate-300 bg-white text-sm font-semibold hover:border-blue-700 hover:bg-blue-50 hover:text-blue-800"
                                >
                                    <a
                                        href="/auth/google"
                                        className="flex items-center justify-center gap-2.5"
                                    >
                                        <svg
                                            className="h-4.5 w-4.5"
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
                                        Masuk / Daftar dengan Akun Google
                                    </a>
                                </Button>
                                <p className="mt-3 text-center text-[11px] text-slate-500">
                                    Satu akun untuk semua layanan surat resmi
                                    Polres Tulang Bawang Barat
                                </p>
                            </div>
                        </section>

                        {/* Jalur Internal */}
                        <section className="flex flex-col rounded-3xl border border-slate-200 bg-slate-50 p-8 sm:p-10">
                            <div className="flex items-center justify-between">
                                <p className="font-mono text-xs font-bold tracking-[0.2em] text-slate-500 uppercase">
                                    Jalur 2 — Internal
                                </p>
                                <Lock className="h-5 w-5 text-slate-500" />
                            </div>

                            <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
                                Portal Petugas & Admin
                            </h2>
                            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                                Khusus personel Polres Tulang Bawang Barat. Satu
                                formulir untuk verifikasi berkas beserta
                                administrasi layanan di dashboard internal.
                            </p>

                            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
                                <p className="font-mono text-[11px] font-bold tracking-widest text-slate-500 uppercase">
                                    Laman Login Internal
                                </p>
                                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                    Berisi autentikasi email aktif polri, sandi
                                    organisasi, dan log audit aktivitas petugas.
                                </p>
                                <div className="mt-4 flex flex-wrap items-center gap-2">
                                    <Button
                                        asChild
                                        size="sm"
                                        className="bg-blue-700 font-semibold text-white hover:bg-blue-800"
                                    >
                                        <Link
                                            href="/login/petugas"
                                            className="flex items-center gap-1.5"
                                        >
                                            <ShieldCheck className="h-3.5 w-3.5" />
                                            Masuk Portal Internal
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        size="sm"
                                        variant="outline"
                                        className="border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                        <Link href="/">Bantuan & FAQ</Link>
                                    </Button>
                                </div>
                            </div>

                            <div className="mt-auto pt-8">
                                <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
                                    <p className="flex items-start gap-2.5">
                                        <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                                        <span>
                                            Layanan darurat Polri tetap dapat
                                            dihubungi lewat panggilan{' '}
                                            <strong className="text-slate-900">
                                                110
                                            </strong>{' '}
                                            (bebas pulsa 24 jam) tanpa login.
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </main>

            <PublicFooter />
        </div>
    );
}

function Check({ className = '' }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M20 6 9 17l-5-5" />
        </svg>
    );
}
