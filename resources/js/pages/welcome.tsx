import { Head, usePage } from '@inertiajs/react';
import { useMemo } from 'react';
import { PublicFooter, PublicNav, PublicTopBar } from '@/components/layout';
import {
    HeroSection,
    ServicesCatalogSection,
    WorkflowFaqSection,
    type LandingServiceItem,
} from '@/features/landing';
import type { Contact, FAQ } from '@/types/models';

type Props = {
    services: LandingServiceItem[];
    faqs: FAQ[];
    contact: Contact;
};

const navLinks = [
    { href: '#layanan', label: 'Layanan' },
    { href: '#alur', label: 'Alur' },
    { href: '#faq', label: 'FAQ' },
    { href: '#kontak', label: 'Kontak' },
];

export default function Welcome({ services, faqs, contact }: Props) {
    const { auth } = usePage().props;

    const userDashboardRoute =
        auth?.user?.role === 'masyarakat' ? '/dashboard' : '/';

    const tickerItems = useMemo(
        () => [
            ...services.map((s) => s.code.toUpperCase()),
            'Bebas Pungli',
            'Darurat 110',
            'Pelayanan Presisi',
            'Polres Tulang Bawang Barat',
        ],
        [services],
    );

    return (
        <div className="min-h-screen w-full overflow-x-clip bg-white text-slate-900 antialiased">
            <Head title="SIPESAT — Pelayanan Surat Online Polres Tulang Bawang Barat" />

            <PublicTopBar />
            <PublicNav links={navLinks} />

            <HeroSection
                servicesCount={services.length}
                tickerItems={tickerItems}
            />

            <ServicesCatalogSection
                services={services}
                isAuthenticated={Boolean(auth?.user)}
            />

            <WorkflowFaqSection
                faqs={faqs}
                contact={contact}
                startApplicationHref={
                    auth?.user ? userDashboardRoute : '/login'
                }
            />

            <PublicFooter
                variant="full"
                services={services}
                contact={contact}
            />
        </div>
    );
}
