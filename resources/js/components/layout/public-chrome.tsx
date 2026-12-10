import { Link, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

type NavLink = {
    href: string;
    label: string;
};

type FooterService = {
    id: number | string;
    code: string;
    name: string;
};

type FooterContact = {
    address?: string;
    phone?: string;
    email?: string;
};

export function PublicTopBar() {
    return (
        <div className="w-full bg-slate-950 px-4 py-2.5 font-mono text-[11px] text-slate-400 sm:px-10 lg:px-16">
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
                    DARURAT: <span className="font-bold text-white">110</span>
                </p>
            </div>
        </div>
    );
}

export function PublicNav({ links }: { links?: NavLink[] }) {
    const { auth } = usePage().props;

    const dashboardRoute =
        auth?.user?.role === 'masyarakat' ? '/dashboard' : '/';

    const items = links ?? [
        { href: '/#layanan', label: 'Layanan' },
        { href: '/#alur', label: 'Alur' },
        { href: '/#faq', label: 'FAQ' },
        { href: '/#kontak', label: 'Kontak' },
    ];

    return (
        <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white">
            <div className="mx-auto flex h-18 w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-10 lg:px-16">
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
                    {items.map((item) =>
                        item.href.startsWith('#') ||
                        item.href.startsWith('/#') ? (
                            <a
                                key={item.href}
                                href={item.href}
                                className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                            >
                                {item.label}
                            </a>
                        ) : (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                            >
                                {item.label}
                            </Link>
                        ),
                    )}
                </nav>

                <Button
                    asChild
                    className="rounded-full bg-blue-600 px-5 text-sm font-semibold text-white shadow-[3px_3px_0_0_#1e3a8a] hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                >
                    <Link href={auth?.user ? dashboardRoute : '/login'}>
                        {auth?.user?.role === 'masyarakat'
                            ? 'Dashboard'
                            : auth?.user
                              ? 'Beranda'
                              : 'Masuk'}
                    </Link>
                </Button>
            </div>
        </header>
    );
}

export function PublicFooter({
    variant = 'compact',
    services,
    contact,
}: {
    variant?: 'compact' | 'full';
    services?: FooterService[];
    contact?: FooterContact;
}) {
    if (variant === 'compact') {
        return (
            <footer className="w-full bg-slate-950 px-6 py-8 sm:px-10 lg:px-16">
                <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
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
                            <span className="font-mono text-[11px] text-slate-400">
                                POLDA LAMPUNG — KEPOLISIAN NEGARA REPUBLIK
                                INDONESIA
                            </span>
                        </div>
                    </div>
                    <p className="font-mono text-[11px] tracking-wide text-slate-400">
                        &copy; {new Date().getFullYear()} POLRES TULANG BAWANG
                        BARAT
                    </p>
                </div>
            </footer>
        );
    }

    return (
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
                                Indonesia. Melayani masyarakat dengan presisi,
                                responsibilitas, transparansi berkeadilan.
                            </p>
                        </div>
                    </div>

                    <div>
                        <p className="font-mono text-[11px] font-bold tracking-[0.2em] text-white uppercase">
                            Layanan
                        </p>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            {services?.map((service) => (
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
                        <ul className="mt-4 space-y-2.5 text-sm break-words">
                            <li>
                                {contact?.address ||
                                    'Polres Tulang Bawang Barat, Lampung'}
                            </li>
                            <li>{contact?.phone || '-'}</li>
                            <li className="break-all">
                                {contact?.email || '-'}
                            </li>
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
                    &copy; {new Date().getFullYear()} POLRES TULANG BAWANG BARAT
                    — KEPOLISIAN NEGARA REPUBLIK INDONESIA
                </p>
            </div>
        </footer>
    );
}
