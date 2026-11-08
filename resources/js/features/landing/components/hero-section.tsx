import { ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

export type LandingServiceItem = {
    id: number;
    code: string;
    name: string;
    unit?: string | null;
    description: string;
    estimated_duration?: string | null;
    estimated_cost?: string | null;
    source_reference?: string | null;
    requirements?: {
        label: string;
        requirement_type: string;
        is_online_upload?: boolean;
        is_physical_document?: boolean;
    }[];
};

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

const heroTimeline = [
    {
        label: 'Formulir & dokumen diterima',
        time: 'Hari ini, 09.12',
        state: 'done',
    },
    { label: 'Verifikasi petugas', time: 'Hari ini, 10.30', state: 'done' },
    { label: 'Penerbitan surat', time: 'Sedang diproses', state: 'current' },
    { label: 'Siap diambil di loket', time: 'Estimasi besok', state: 'next' },
] as const;

const mockupFiles = [
    'ktp-elektronik.jpg',
    'kartu-keluarga.pdf',
    'pas-foto-4x6.jpg',
];

type Props = {
    servicesCount: number;
    tickerItems: string[];
};

export function HeroSection({ servicesCount, tickerItems }: Props) {
    const stats = [
        {
            value: String(servicesCount),
            label: 'Jenis surat resmi terpadu',
        },
        { value: '15-30m', label: 'Estimasi pelayanan loket fisik' },
        { value: 'Bebas Pungli', label: 'Transparan & PNBP resmi negara' },
        { value: '110', label: 'Panggilan darurat Polri siaga 24 jam' },
    ];

    return (
        <>
            <section className="relative w-full overflow-hidden bg-blue-600 px-6 py-16 text-white sm:py-20 lg:px-16 xl:px-24">
                <div
                    aria-hidden
                    className="absolute inset-0"
                    style={{ backgroundImage: gridPattern }}
                />
                <span
                    aria-hidden
                    className="absolute top-10 left-[12%] hidden font-mono text-4xl font-bold text-white/15 select-none lg:block"
                >
                    +
                </span>
                <span
                    aria-hidden
                    className="absolute right-[38%] bottom-24 hidden font-mono text-3xl font-bold text-white/15 select-none lg:block"
                >
                    +
                </span>

                <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
                    <div>
                        <p className="font-mono text-xs font-bold tracking-[0.2em] text-blue-100 uppercase sm:text-sm">
                            Pelayanan Surat Terpadu Secara Daring
                        </p>
                        <h1 className="mt-5 max-w-xl text-4xl font-extrabold tracking-tight sm:text-5xl xl:text-6xl xl:leading-[1.08]">
                            Ajukan surat kepolisian{' '}
                            <span className="text-blue-200">tanpa antre</span>,
                            tanpa calo.
                        </h1>
                        <p className="mt-6 max-w-xl text-base leading-relaxed text-blue-100">
                            Isi formulir dan unggah dokumen dari rumah. Petugas
                            kami yang memverifikasi, Anda cukup datang ke Polres
                            saat surat sudah siap diambil.
                        </p>
                        <div className="mt-9 flex flex-wrap items-center gap-3">
                            <Button
                                asChild
                                size="lg"
                                className="rounded-full bg-white px-8 text-sm font-semibold text-blue-700 shadow-[4px_4px_0_0_#1e3a8a] hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none"
                            >
                                <a href="#layanan" className="gap-2">
                                    Lihat Layanan
                                    <ArrowRight className="h-4 w-4" />
                                </a>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                size="lg"
                                className="rounded-full border border-white/40 bg-transparent px-8 text-sm font-semibold text-white hover:bg-white hover:text-blue-700"
                            >
                                <a href="#alur">Cara Mengajukan</a>
                            </Button>
                        </div>
                        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-blue-100">
                            {[
                                'Resmi Polres Tulang Bawang Barat',
                                'Gratis, tanpa biaya layanan',
                                'Proses terpantau transparan',
                            ].map((item) => (
                                <span
                                    key={item}
                                    className="flex items-center gap-2"
                                >
                                    <Check className="h-4 w-4 font-bold" />
                                    {item}
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className="relative hidden lg:block">
                        <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-[12px_12px_0_0_#1e40af]">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                <div>
                                    <p className="font-mono text-[11px] font-bold tracking-widest text-slate-400 uppercase">
                                        Pengajuan
                                    </p>
                                    <p className="mt-0.5 text-base font-bold tracking-tight">
                                        Surat Keterangan Catatan Kepolisian
                                    </p>
                                </div>
                                <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-bold tracking-wide text-blue-700 uppercase">
                                    <span className="h-2 w-2 rounded-full bg-blue-600" />
                                    Proses
                                </span>
                            </div>

                            <div className="mt-5">
                                {heroTimeline.map((item, i) => (
                                    <div
                                        key={item.label}
                                        className="relative flex gap-4 pb-5 last:pb-0"
                                    >
                                        {i < heroTimeline.length - 1 && (
                                            <span className="absolute top-5 left-[7px] h-full w-0.5 bg-slate-100" />
                                        )}
                                        <span
                                            className={`relative z-10 mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                                                item.state === 'done'
                                                    ? 'border-blue-600 bg-blue-600'
                                                    : item.state === 'current'
                                                      ? 'border-blue-600 bg-white'
                                                      : 'border-slate-300 bg-white'
                                            }`}
                                        >
                                            {item.state === 'done' && (
                                                <Check className="h-2.5 w-2.5 text-white" />
                                            )}
                                            {item.state === 'current' && (
                                                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                                            )}
                                        </span>
                                        <div className="min-w-0">
                                            <p
                                                className={`text-sm font-semibold ${
                                                    item.state === 'next'
                                                        ? 'text-slate-400'
                                                        : 'text-slate-900'
                                                }`}
                                            >
                                                {item.label}
                                            </p>
                                            <p
                                                className={`font-mono text-[11px] ${
                                                    item.state === 'current'
                                                        ? 'font-bold text-blue-600'
                                                        : 'text-slate-400'
                                                }`}
                                            >
                                                {item.time}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-5 grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100 pt-4 text-center">
                                <div>
                                    <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                                        Reg
                                    </p>
                                    <p className="mt-1 font-mono text-xs font-bold text-slate-900">
                                        #0482
                                    </p>
                                </div>
                                <div>
                                    <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                                        Berkas
                                    </p>
                                    <p className="mt-1 font-mono text-xs font-bold text-slate-900">
                                        3/3
                                    </p>
                                </div>
                                <div>
                                    <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                                        Estimasi
                                    </p>
                                    <p className="mt-1 font-mono text-xs font-bold text-blue-700">
                                        BESOK
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="absolute -top-8 -right-4 z-20 w-52 rotate-2 rounded-xl bg-white p-4 shadow-[6px_6px_0_0_rgba(15,23,42,0.2)]">
                            <p className="font-mono text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                                Berkas Terkirim
                            </p>
                            <div className="mt-3 space-y-2">
                                {mockupFiles.map((file) => (
                                    <div
                                        key={file}
                                        className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5"
                                    >
                                        <span className="truncate font-mono text-[11px] text-slate-600">
                                            {file}
                                        </span>
                                        <Check className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="absolute -bottom-8 -left-6 z-20 -rotate-2 rounded-xl bg-slate-950 px-4 py-3 text-white shadow-[6px_6px_0_0_#1d4ed8]">
                            <div className="flex items-center gap-3">
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600">
                                    <Check className="h-4 w-4" />
                                </span>
                                <div>
                                    <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                                        Status Pengajuan
                                    </p>
                                    <p className="text-sm font-bold">
                                        Diverifikasi petugas
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <div className="w-full overflow-hidden border-y border-blue-800 bg-blue-700 py-3 motion-reduce:hidden">
                <div className="flex w-max animate-[ticker-scroll_28s_linear_infinite] gap-0 motion-reduce:hidden">
                    {[0, 1].map((copy) => (
                        <div
                            key={copy}
                            className="flex items-center"
                            aria-hidden={copy === 1}
                        >
                            {tickerItems.map((item) => (
                                <span
                                    key={`${copy}-${item}`}
                                    className="flex items-center gap-8 px-8 font-mono text-xs font-bold tracking-[0.2em] text-blue-100 uppercase"
                                >
                                    {item}
                                    <span className="text-white/50">+</span>
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
            <section className="w-full border-b border-slate-200 bg-white px-6 py-12 lg:px-16 xl:px-24">
                <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-y-8 lg:grid-cols-4 lg:divide-x lg:divide-slate-200">
                    {stats.map((stat, i) => (
                        <div
                            key={stat.label}
                            className={`text-center ${i > 0 ? 'lg:pl-8' : ''}`}
                        >
                            <p className="text-5xl font-extrabold tracking-tight text-blue-600">
                                {stat.value}
                            </p>
                            <p className="mt-2 text-sm text-slate-500">
                                {stat.label}
                            </p>
                        </div>
                    ))}
                </div>
            </section>
        </>
    );
}
