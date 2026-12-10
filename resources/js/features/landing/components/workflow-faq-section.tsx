import { Link } from '@inertiajs/react';
import { ChevronDown, ChevronUp, Clock, MapPin, Phone } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Contact, FAQ } from '@/types/models';

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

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

type Props = {
    faqs: FAQ[];
    contact: Contact;
    startApplicationHref: string;
};

export function WorkflowFaqSection({
    faqs,
    contact,
    startApplicationHref,
}: Props) {
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
    const displayFaqs = useMemo(() => (faqs || []).slice(0, 4), [faqs]);

    const toggleFaq = (index: number) => {
        setOpenFaqIndex((prev) => (prev === index ? null : index));
    };

    return (
        <>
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
                                <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] transition-all duration-200 hover:-translate-y-1">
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
            <section
                id="faq"
                className="w-full scroll-mt-20 bg-white px-6 py-20 sm:py-24 lg:px-16 xl:px-24"
            >
                <div className="mx-auto grid w-full max-w-7xl gap-12 lg:grid-cols-[0.85fr_1.15fr]">
                    <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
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
                        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-7">
                            <div className="flex items-center gap-3">
                                <MapPin className="h-5 w-5 shrink-0 text-blue-600" />
                                <h3 className="text-base font-bold text-slate-900">
                                    Alamat & Jam Layanan
                                </h3>
                            </div>
                            <p className="mt-4 text-sm leading-relaxed break-words text-slate-600">
                                {contact?.address ||
                                    'Polres Tulang Bawang Barat, Lampung'}
                            </p>
                            <div className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-sm">
                                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                                <p className="min-w-0 break-words text-slate-600">
                                    {contact?.hours ||
                                        'Senin–Jumat, 08.00–15.00 WIB'}
                                </p>
                            </div>
                        </div>

                        <div className="min-w-0 rounded-2xl bg-blue-600 p-5 text-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-7">
                            <div className="flex items-center gap-3">
                                <Phone className="h-5 w-5 shrink-0" />
                                <h3 className="text-base font-bold">
                                    Kontak & Pengaduan
                                </h3>
                            </div>
                            <div className="mt-4 space-y-3 text-sm">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                    <span className="shrink-0 text-blue-100">
                                        Telepon layanan
                                    </span>
                                    <span className="min-w-0 font-semibold break-words">
                                        {contact?.phone || '-'}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-white/15 pt-3">
                                    <span className="shrink-0 text-blue-100">
                                        Email
                                    </span>
                                    <span className="min-w-0 font-semibold break-all">
                                        {contact?.email || '-'}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-white/15 pt-3">
                                    <span className="shrink-0 text-blue-100">
                                        Darurat (24 jam)
                                    </span>
                                    <span className="font-bold">110</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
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
                            <Link href={startApplicationHref}>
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
        </>
    );
}
