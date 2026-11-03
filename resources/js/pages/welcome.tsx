import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    ChevronDown,
    ChevronUp,
    Clock,
    MapPin,
    Phone,
    Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Contact, FAQ, Service } from '@/types/models';

type ServiceItem = Pick<
    Service,
    | 'id'
    | 'code'
    | 'name'
    | 'description'
    | 'estimated_duration'
    | 'estimated_cost'
> & {
    requirements?: {
        label: string;
        requirement_type: string;
        is_online_upload?: boolean;
        is_physical_document?: boolean;
    }[];
};

type Props = {
    services: ServiceItem[];
    faqs: FAQ[];
    contact: Contact;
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

const tickerItems = [
    'SKCK',
    'SKTLK',
    'SIK',
    'SKBN',
    'SP2K',
    'Bebas Pungli',
    'Darurat 110',
    'Layanan SPKT Terpadu',
];

const stats = [
    { value: '5', label: 'Jenis surat resmi online' },
    { value: '±1', label: 'Hari kerja proses verifikasi' },
    { value: 'Rp0', label: 'Tanpa biaya layanan' },
    { value: '24/7', label: 'Akses pengajuan kapan pun' },
];

const steps = [
    {
        step: '01',
        title: 'Masuk akun',
        desc: 'Masuk menggunakan akun Google Anda.',
    },
    {
        step: '02',
        title: 'Isi & unggah',
        desc: 'Pilih jenis surat, isi formulir, unggah dokumen.',
    },
    {
        step: '03',
        title: 'Verifikasi',
        desc: 'Petugas memeriksa kelengkapan berkas Anda.',
    },
    {
        step: '04',
        title: 'Ambil surat',
        desc: 'Datang ke loket saat status siap diambil.',
    },
];

const eyebrowClass =
    'font-mono text-xs font-bold uppercase tracking-[0.2em] text-blue-600';

function pad(n: number) {
    return String(n).padStart(2, '0');
}

export default function Welcome({ services, faqs, contact }: Props) {
    const { auth } = usePage().props;
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

    const userDashboardRoute =
        auth?.user?.role === 'admin'
            ? '/admin/dashboard'
            : auth?.user?.role === 'petugas'
              ? '/petugas/dashboard'
              : '/dashboard';

    const serviceUnitMap: Record<string, { unit: string; category: string }> = {
        skck: { unit: 'Satintelkam', category: 'intelkam' },
        sktlk: { unit: 'SPKT', category: 'spkt' },
        sik: { unit: 'Satintelkam', category: 'intelkam' },
        skbn: { unit: 'Dokkes & Satresnarkoba', category: 'narkoba' },
        sp2k: { unit: 'Satlantas', category: 'lantas' },
    };

    const categories = [
        { key: 'all', label: 'Semua Layanan' },
        { key: 'intelkam', label: 'Intelkam' },
        { key: 'spkt', label: 'SPKT' },
        { key: 'narkoba', label: 'Dokkes' },
        { key: 'lantas', label: 'Satlantas' },
    ];

    const filteredServices = useMemo(() => {
        return services.filter((service) => {
            const matchesSearch =
                service.name
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                service.code
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                (service.description &&
                    service.description
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase()));

            const serviceCategory =
                serviceUnitMap[service.code]?.category || 'lainnya';

            const matchesCategory =
                selectedCategory === 'all' ||
                serviceCategory === selectedCategory;

            return matchesSearch && matchesCategory;
        });
    }, [services, searchQuery, selectedCategory]);

    const toggleFaq = (index: number) => {
        setOpenFaqIndex((prev) => (prev === index ? null : index));
    };

    const displayFaqs = useMemo(() => (faqs || []).slice(0, 4), [faqs]);

    return (
        <div className="min-h-screen w-full bg-white text-slate-900 antialiased">
            <Head title="SIPESAT — Pelayanan Surat Online Polres Tulang Bawang Barat" />

            {/* Top Bar */}
            <div className="w-full bg-slate-950 px-6 py-2.5 font-mono text-[11px] text-slate-400 sm:px-10 lg:px-16">
                <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-1.5 sm:flex-row">
                    <p className="text-center tracking-wide sm:text-left">
                        <span className="font-bold text-white">
                            KEPOLISIAN NEGARA REPUBLIK INDONESIA
                        </span>
                        <span className="hidden sm:inline">
                            {' '}
                            / POLDA LAMPUNG / POLRES TULANG BAWANG BARAT
                        </span>
                    </p>
                    <p className="tracking-wide">
                        DARURAT:{' '}
                        <span className="font-bold text-white">110</span>
                    </p>
                </div>
            </div>

            {/* Navbar */}
            <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white">
                <div className="mx-auto flex h-18 w-full max-w-7xl items-center justify-between px-6 py-3 sm:px-10 lg:px-16">
                    <Link href="/" className="flex items-center gap-3">
                        <img
                            src="/logo-polri.svg"
                            alt="Lambang Polri"
                            className="h-10 w-10 object-contain"
                        />
                        <div className="flex flex-col">
                            <span className="text-base font-bold tracking-tight text-slate-900">
                                SIPESAT
                            </span>
                            <span className="text-xs text-slate-500">
                                Polres Tulang Bawang Barat
                            </span>
                        </div>
                    </Link>

                    <nav className="hidden items-center gap-1 md:flex">
                        {[
                            { href: '#layanan', label: 'Layanan' },
                            { href: '#alur', label: 'Alur' },
                            { href: '#faq', label: 'FAQ' },
                            { href: '#kontak', label: 'Kontak' },
                        ].map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>

                    <Button
                        asChild
                        className="rounded-full bg-blue-600 px-5 text-sm font-semibold text-white shadow-[3px_3px_0_0_#1e3a8a] hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                    >
                        <Link href={auth?.user ? userDashboardRoute : '/login'}>
                            {auth?.user ? 'Dashboard' : 'Masuk'}
                        </Link>
                    </Button>
                </div>
            </header>

            {/* Hero */}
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

                    {/* Kolase mockup */}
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

            {/* Ticker */}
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

            {/* Statistik */}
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

            {/* Layanan */}
            <section
                id="layanan"
                className="w-full scroll-mt-20 bg-slate-50 px-6 py-20 sm:py-24 lg:px-16 xl:px-24"
            >
                <div className="mx-auto w-full max-w-7xl">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                        <div className="max-w-2xl">
                            <p className={eyebrowClass}>Layanan</p>
                            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                                Jenis surat yang dapat diajukan
                            </h2>
                            <p className="mt-3 text-sm text-slate-600">
                                Semua layanan berikut dapat diajukan secara
                                online oleh masyarakat Kabupaten Tulang Bawang
                                Barat.
                            </p>
                        </div>
                        <p className="hidden shrink-0 font-mono text-sm font-bold tracking-widest text-blue-600 sm:block">
                            [ {pad(filteredServices.length)} /{' '}
                            {pad(services.length)} ]
                        </p>
                    </div>

                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="relative flex-1">
                            <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <Input
                                placeholder="Cari jenis surat…"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-11 rounded-full border-slate-200 bg-white pl-11 text-sm"
                            />
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {categories.map((cat) => (
                                <button
                                    key={cat.key}
                                    type="button"
                                    onClick={() => setSelectedCategory(cat.key)}
                                    className={`rounded-full px-4 py-2 font-mono text-xs font-bold tracking-wide uppercase transition-colors ${
                                        selectedCategory === cat.key
                                            ? 'bg-blue-600 text-white shadow-[3px_3px_0_0_#1e3a8a]'
                                            : 'bg-white text-slate-600 shadow-[3px_3px_0_0_rgba(148,163,184,0.4)] hover:bg-slate-100'
                                    }`}
                                >
                                    {cat.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {filteredServices.length === 0 ? (
                        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
                            Tidak ada layanan yang cocok dengan pencarian Anda.
                        </div>
                    ) : (
                        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
                            {filteredServices.map((service, index) => {
                                const onlineReqs =
                                    service.requirements?.filter(
                                        (r) => r.is_online_upload,
                                    ) ?? [];
                                const physicalReqs =
                                    service.requirements?.filter(
                                        (r) => r.is_physical_document,
                                    ) ?? [];

                                return (
                                    <div
                                        key={service.id}
                                        className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 transition-all duration-200 hover:-translate-y-1 hover:border-blue-600/40 hover:shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between">
                                                <span className="font-mono text-xs font-bold tracking-[0.2em] text-blue-700 uppercase">
                                                    {service.code}
                                                </span>
                                                <span className="font-mono text-xs text-slate-300 transition-colors group-hover:text-blue-600">
                                                    {pad(index + 1)}
                                                </span>
                                            </div>
                                            <h3 className="mt-2 text-lg font-bold tracking-tight text-slate-900">
                                                {service.name}
                                            </h3>
                                            <p className="mt-1 font-mono text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                                                {serviceUnitMap[service.code]
                                                    ?.unit ||
                                                    'Pelayanan Terpadu'}
                                            </p>
                                            <p className="mt-3 text-sm leading-relaxed text-slate-600">
                                                {service.description}
                                            </p>

                                            <div className="mt-5 grid grid-cols-3 divide-x divide-slate-100 border-y border-slate-100 py-3.5">
                                                <div className="pr-3">
                                                    <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                                        Estimasi
                                                    </p>
                                                    <p className="mt-1 line-clamp-2 text-xs font-semibold text-slate-900">
                                                        {service.estimated_duration ||
                                                            '1 hari kerja'}
                                                    </p>
                                                </div>
                                                <div className="px-3">
                                                    <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                                        Biaya
                                                    </p>
                                                    <p className="mt-1 line-clamp-2 text-xs font-semibold text-blue-700">
                                                        {service.estimated_cost ||
                                                            'Gratis'}
                                                    </p>
                                                </div>
                                                <div className="pl-3">
                                                    <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                                        Dokumen
                                                    </p>
                                                    <p className="mt-1 text-xs font-semibold text-slate-900">
                                                        {onlineReqs.length}{' '}
                                                        unggah
                                                        <br />
                                                        {
                                                            physicalReqs.length
                                                        }{' '}
                                                        fisik
                                                    </p>
                                                </div>
                                            </div>

                                            {service.requirements &&
                                                service.requirements.length >
                                                    0 && (
                                                    <p className="mt-4 text-xs leading-relaxed text-slate-500">
                                                        <span className="font-semibold text-slate-700">
                                                            Syarat utama:{' '}
                                                        </span>
                                                        {service.requirements
                                                            .slice(0, 3)
                                                            .map((r) => r.label)
                                                            .join(', ')}
                                                        {service.requirements
                                                            .length > 3
                                                            ? ', dan lainnya.'
                                                            : '.'}
                                                    </p>
                                                )}
                                        </div>

                                        <div className="mt-6 flex items-center justify-end gap-2">
                                            <Button
                                                asChild
                                                variant="outline"
                                                size="sm"
                                                className="rounded-full border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                            >
                                                <Link
                                                    href={`/layanan/${service.code}`}
                                                >
                                                    Detail Syarat
                                                </Link>
                                            </Button>
                                            <Button
                                                asChild
                                                size="sm"
                                                className="rounded-full bg-blue-600 px-5 text-xs font-semibold text-white shadow-[3px_3px_0_0_#1e3a8a] hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                                            >
                                                <Link
                                                    href={
                                                        auth?.user
                                                            ? `/pengajuan/buat/${service.code}`
                                                            : '/login'
                                                    }
                                                >
                                                    Ajukan Sekarang
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* Alur */}
            <section
                id="alur"
                className="relative w-full scroll-mt-20 overflow-hidden bg-blue-600 px-6 py-20 text-white sm:py-24 lg:px-16 xl:px-24"
            >
                <div
                    aria-hidden
                    className="absolute inset-0"
                    style={{ backgroundImage: gridPattern }}
                />
                <div className="relative mx-auto w-full max-w-7xl">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div className="max-w-2xl">
                            <p className="font-mono text-xs font-bold tracking-[0.2em] text-blue-100 uppercase">
                                Alur Pengajuan
                            </p>
                            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                                Empat langkah, selesai
                            </h2>
                        </div>
                        <p className="hidden shrink-0 font-mono text-sm font-bold tracking-widest text-blue-200 sm:block">
                            [ {pad(steps.length)} LANGKAH ]
                        </p>
                    </div>

                    <div className="relative mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
                        <div
                            aria-hidden
                            className="absolute top-6 right-8 left-8 hidden border-t-2 border-dashed border-white/40 lg:block"
                        />
                        {steps.map((item) => (
                            <div key={item.step} className="relative">
                                <span className="relative z-10 inline-block rounded-xl bg-white p-3 font-mono text-xs font-bold text-blue-700 shadow-[4px_4px_0_0_#1e3a8a]">
                                    {item.step}
                                </span>
                                <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 transition-all duration-200 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#1d4ed8]">
                                    <h3 className="text-base font-bold">
                                        {item.title}
                                    </h3>
                                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                        {item.desc}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section
                id="faq"
                className="w-full scroll-mt-20 bg-white px-6 py-20 sm:py-24 lg:px-16 xl:px-24"
            >
                <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[0.85fr_1.15fr]">
                    <div className="lg:sticky lg:top-28 lg:self-start">
                        <p className={eyebrowClass}>FAQ</p>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                            Hal yang sering
                            <br />
                            ditanyakan
                        </h2>
                        <p className="mt-4 text-sm leading-relaxed text-slate-600">
                            Tidak menemukan jawaban yang Anda cari? Hubungi
                            petugas kami langsung.
                        </p>
                        <div className="mt-6 rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/50 p-5">
                            <p className="font-mono text-[10px] font-bold tracking-widest text-blue-700 uppercase">
                                Hotline Layanan
                            </p>
                            <p className="mt-2 font-mono text-sm font-bold text-slate-900">
                                {contact?.phone || '-'}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                {contact?.email || '-'}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {displayFaqs.map((faq, index) => {
                            const isOpen = openFaqIndex === index;
                            return (
                                <div
                                    key={index}
                                    className={`rounded-xl border transition-colors ${
                                        isOpen
                                            ? 'border-blue-600 bg-blue-50/40'
                                            : 'border-slate-200 bg-white hover:border-blue-300'
                                    }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => toggleFaq(index)}
                                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                                    >
                                        <span className="font-mono text-[11px] font-bold text-blue-600">
                                            {pad(index + 1)}
                                        </span>
                                        <span className="flex-1 text-sm font-semibold text-slate-900">
                                            {faq.question}
                                        </span>
                                        {isOpen ? (
                                            <ChevronUp className="h-4 w-4 shrink-0 text-blue-600" />
                                        ) : (
                                            <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                                        )}
                                    </button>
                                    {isOpen && (
                                        <p className="px-13 pb-4 text-sm leading-relaxed text-slate-600">
                                            {faq.answer}
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Kontak */}
            <section
                id="kontak"
                className="w-full scroll-mt-20 bg-slate-50 px-6 py-20 sm:py-24 lg:px-16 xl:px-24"
            >
                <div className="mx-auto w-full max-w-7xl">
                    <div className="max-w-2xl">
                        <p className={eyebrowClass}>Loket & Bantuan</p>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                            Datang langsung bila diperlukan
                        </h2>
                        <p className="mt-3 text-sm text-slate-600">
                            Pengambilan surat fisik dilakukan di loket pelayanan
                            Polres setelah status pengajuan Anda selesai.
                        </p>
                    </div>

                    <div className="mt-10 grid gap-5 sm:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200 bg-white p-7">
                            <div className="flex items-center gap-3">
                                <MapPin className="h-5 w-5 text-blue-600" />
                                <h3 className="text-base font-bold text-slate-900">
                                    Alamat & Jam Layanan
                                </h3>
                            </div>
                            <p className="mt-4 text-sm leading-relaxed text-slate-600">
                                {contact?.address ||
                                    'Polres Tulang Bawang Barat, Lampung'}
                            </p>
                            <div className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-sm">
                                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                                <p className="text-slate-600">
                                    {contact?.hours ||
                                        'Senin–Jumat, 08.00–15.00 WIB'}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-blue-600 p-7 text-white">
                            <div className="flex items-center gap-3">
                                <Phone className="h-5 w-5" />
                                <h3 className="text-base font-bold">
                                    Kontak & Pengaduan
                                </h3>
                            </div>
                            <div className="mt-4 space-y-3 text-sm">
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-blue-100">
                                        Telepon layanan
                                    </span>
                                    <span className="font-semibold">
                                        {contact?.phone || '-'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-4 border-t border-white/15 pt-3">
                                    <span className="text-blue-100">Email</span>
                                    <span className="font-semibold">
                                        {contact?.email || '-'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-4 border-t border-white/15 pt-3">
                                    <span className="text-blue-100">
                                        Darurat (24 jam)
                                    </span>
                                    <span className="font-bold">110</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="w-full bg-blue-700 px-6 py-14 lg:px-16 xl:px-24">
                <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                    <div className="max-w-xl">
                        <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                            Siap mengajukan surat Anda?
                        </h2>
                        <p className="mt-2 text-sm text-blue-100">
                            Butuh kurang dari 10 menit untuk menyelesaikan
                            pengajuan pertama Anda.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            asChild
                            size="lg"
                            className="rounded-full bg-white px-8 text-sm font-semibold text-blue-700 shadow-[4px_4px_0_0_rgba(15,23,42,0.3)] hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none"
                        >
                            <Link
                                href={
                                    auth?.user ? userDashboardRoute : '/login'
                                }
                            >
                                Mulai Pengajuan
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            size="lg"
                            className="rounded-full border border-white/40 bg-transparent px-8 text-sm font-semibold text-white hover:bg-white hover:text-blue-700"
                        >
                            <a href="#layanan">Lihat Layanan</a>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="w-full bg-slate-950 px-6 py-14 text-slate-400 sm:px-10 lg:px-16">
                <div className="mx-auto w-full max-w-7xl">
                    <div className="grid gap-10 border-b border-white/10 pb-10 md:grid-cols-[1.2fr_1fr_1fr]">
                        <div className="flex items-start gap-3">
                            <img
                                src="/logo-polri.svg"
                                alt="Lambang Polri"
                                className="h-10 w-10 object-contain"
                            />
                            <div>
                                <p className="text-sm font-bold text-white">
                                    SIPESAT — Polres Tulang Bawang Barat
                                </p>
                                <p className="mt-1.5 max-w-xs text-xs leading-relaxed">
                                    Polda Lampung, Kepolisian Negara Republik
                                    Indonesia. Melayani masyarakat dengan
                                    presisi, responsibilitas, transparansi
                                    berkeadilan.
                                </p>
                            </div>
                        </div>

                        <div>
                            <p className="font-mono text-[11px] font-bold tracking-[0.2em] text-white uppercase">
                                Layanan
                            </p>
                            <ul className="mt-4 space-y-2.5 text-sm">
                                {services.map((service) => (
                                    <li key={service.id}>
                                        <Link
                                            href={`/layanan/${service.code}`}
                                            className="transition-colors hover:text-white"
                                        >
                                            {service.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <p className="font-mono text-[11px] font-bold tracking-[0.2em] text-white uppercase">
                                Kontak
                            </p>
                            <ul className="mt-4 space-y-2.5 text-sm">
                                <li>
                                    {contact?.address ||
                                        'Polres Tulang Bawang Barat, Lampung'}
                                </li>
                                <li>{contact?.phone || '-'}</li>
                                <li>{contact?.email || '-'}</li>
                                <li>
                                    Darurat 24 jam:{' '}
                                    <span className="font-bold text-white">
                                        110
                                    </span>
                                </li>
                            </ul>
                        </div>
                    </div>
                    <p className="pt-8 text-center font-mono text-[11px] tracking-wide">
                        &copy; {new Date().getFullYear()} POLRES TULANG BAWANG
                        BARAT — KEPOLISIAN NEGARA REPUBLIK INDONESIA
                    </p>
                </div>
            </footer>
        </div>
    );
}
