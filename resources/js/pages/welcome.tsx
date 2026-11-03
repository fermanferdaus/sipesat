import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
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

export default function Welcome({ services, faqs, contact }: Props) {
    const { auth, name } = usePage().props;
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
            <div className="w-full bg-slate-950 px-6 py-2.5 text-xs text-slate-400 sm:px-10 lg:px-16">
                <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-1.5 sm:flex-row">
                    <p className="text-center tracking-wide sm:text-left">
                        <span className="font-semibold text-white">
                            Kepolisian Negara Republik Indonesia
                        </span>
                        <span className="hidden sm:inline">
                            {' '}
                            — Polda Lampung — Resor Tulang Bawang Barat
                        </span>
                    </p>
                    <p className="font-medium">
                        Nomor Darurat:{' '}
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
                                {name || 'SIPESAT'}
                            </span>
                            <span className="text-xs text-slate-500">
                                Polres Tulang Bawang Barat
                            </span>
                        </div>
                    </Link>

                    <nav className="hidden items-center gap-1 md:flex">
                        <a
                            href="#layanan"
                            className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                            Layanan
                        </a>
                        <a
                            href="#alur"
                            className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                            Alur
                        </a>
                        <a
                            href="#faq"
                            className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                            FAQ
                        </a>
                        <a
                            href="#kontak"
                            className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                            Kontak
                        </a>
                    </nav>

                    <Button
                        asChild
                        className="rounded-full bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        <Link href={auth?.user ? userDashboardRoute : '/login'}>
                            {auth?.user ? 'Dashboard' : 'Masuk'}
                        </Link>
                    </Button>
                </div>
            </header>

            {/* Hero */}
            <section className="w-full bg-blue-600 px-6 py-20 text-white sm:py-28 lg:px-16 xl:px-24">
                <div className="mx-auto max-w-4xl text-center">
                    <p className="text-sm font-semibold tracking-widest text-blue-100 uppercase">
                        Pelayanan Surat Terpadu Secara Daring
                    </p>
                    <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                        Ajukan surat kepolisian
                        <br />
                        tanpa antre, tanpa calo.
                    </h1>
                    <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-blue-100">
                        Isi formulir dan unggah dokumen dari rumah. Petugas kami
                        yang memverifikasi, Anda cukup datang ke Polres saat
                        surat sudah siap diambil.
                    </p>
                    <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                        <Button
                            asChild
                            size="lg"
                            className="rounded-full bg-white px-8 text-sm font-semibold text-blue-700 hover:bg-blue-50"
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
                </div>
            </section>

            {/* Layanan */}
            <section
                id="layanan"
                className="w-full bg-slate-50 px-6 py-20 sm:py-24 lg:px-16 xl:px-24"
            >
                <div className="mx-auto w-full max-w-7xl">
                    <div className="max-w-2xl">
                        <p className="text-sm font-semibold tracking-widest text-blue-600 uppercase">
                            Layanan
                        </p>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                            Jenis surat yang dapat diajukan
                        </h2>
                        <p className="mt-3 text-sm text-slate-600">
                            Semua layanan berikut dapat diajukan secara online
                            oleh masyarakat Kabupaten Tulang Bawang Barat.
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
                                    className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                                        selectedCategory === cat.key
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-white text-slate-600 hover:bg-slate-200/60'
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
                            {filteredServices.map((service) => {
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
                                        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 transition-all hover:border-blue-600/40 hover:shadow-sm"
                                    >
                                        <div>
                                            <h3 className="text-lg font-bold tracking-tight text-slate-900">
                                                {service.name}
                                            </h3>
                                            <p className="mt-1 text-xs font-medium text-slate-500">
                                                Unit Pelayanan:{' '}
                                                {serviceUnitMap[service.code]
                                                    ?.unit ||
                                                    'Pelayanan Terpadu'}
                                            </p>
                                            <p className="mt-3 text-sm leading-relaxed text-slate-600">
                                                {service.description}
                                            </p>

                                            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm">
                                                <div className="flex items-center justify-between gap-4">
                                                    <span className="text-slate-500">
                                                        Estimasi waktu
                                                    </span>
                                                    <span className="font-semibold text-slate-900">
                                                        {service.estimated_duration ||
                                                            '1 hari kerja'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between gap-4">
                                                    <span className="text-slate-500">
                                                        Biaya
                                                    </span>
                                                    <span className="font-semibold text-blue-700">
                                                        {service.estimated_cost ||
                                                            'Gratis'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between gap-4">
                                                    <span className="text-slate-500">
                                                        Dokumen
                                                    </span>
                                                    <span className="font-semibold text-slate-900">
                                                        {onlineReqs.length}{' '}
                                                        unggahan ·{' '}
                                                        {physicalReqs.length}{' '}
                                                        fisik
                                                    </span>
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
                                                className="rounded-full bg-blue-600 px-5 text-xs font-semibold text-white hover:bg-blue-700"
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
                className="w-full bg-blue-600 px-6 py-20 text-white sm:py-24 lg:px-16 xl:px-24"
            >
                <div className="mx-auto w-full max-w-7xl">
                    <div className="max-w-2xl">
                        <p className="text-sm font-semibold tracking-widest text-blue-100 uppercase">
                            Alur Pengajuan
                        </p>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                            Empat langkah, selesai
                        </h2>
                    </div>

                    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {[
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
                        ].map((item) => (
                            <div
                                key={item.step}
                                className="rounded-2xl bg-white p-6 text-slate-900"
                            >
                                <span className="font-mono text-sm font-bold text-blue-600">
                                    {item.step}
                                </span>
                                <h3 className="mt-3 text-base font-bold">
                                    {item.title}
                                </h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                    {item.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section
                id="faq"
                className="w-full bg-white px-6 py-20 sm:py-24 lg:px-16 xl:px-24"
            >
                <div className="mx-auto w-full max-w-3xl">
                    <div className="text-center">
                        <p className="text-sm font-semibold tracking-widest text-blue-600 uppercase">
                            Pertanyaan Umum
                        </p>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                            Hal yang sering ditanyakan
                        </h2>
                    </div>

                    <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
                        {displayFaqs.map((faq, index) => {
                            const isOpen = openFaqIndex === index;
                            return (
                                <div key={index}>
                                    <button
                                        type="button"
                                        onClick={() => toggleFaq(index)}
                                        className="flex w-full items-center justify-between gap-4 py-5 text-left"
                                    >
                                        <span className="text-sm font-semibold text-slate-900">
                                            {faq.question}
                                        </span>
                                        {isOpen ? (
                                            <ChevronUp className="h-4 w-4 shrink-0 text-blue-600" />
                                        ) : (
                                            <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                                        )}
                                    </button>
                                    {isOpen && (
                                        <p className="pb-5 text-sm leading-relaxed text-slate-600">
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
                className="w-full bg-slate-50 px-6 py-20 sm:py-24 lg:px-16 xl:px-24"
            >
                <div className="mx-auto w-full max-w-7xl">
                    <div className="max-w-2xl">
                        <p className="text-sm font-semibold tracking-widest text-blue-600 uppercase">
                            Loket & Bantuan
                        </p>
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

            {/* Footer */}
            <footer className="w-full bg-slate-950 px-6 py-10 text-slate-400 sm:px-10 lg:px-16">
                <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
                    <div className="flex items-center gap-3">
                        <img
                            src="/logo-polri.svg"
                            alt="Lambang Polri"
                            className="h-9 w-9 object-contain"
                        />
                        <div className="flex flex-col">
                            <span className="text-sm font-bold text-white">
                                SIPESAT — Polres Tulang Bawang Barat
                            </span>
                            <span className="text-xs">
                                Polda Lampung, Kepolisian Republik Indonesia
                            </span>
                        </div>
                    </div>
                    <p className="text-xs">
                        &copy; {new Date().getFullYear()} Polres Tulang Bawang
                        Barat
                    </p>
                </div>
            </footer>
        </div>
    );
}
