import { Head, router, usePoll } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    Check,
    CheckCircle2,
    ChevronDown,
    Clock,
    Copy,
    CreditCard,
    Download,
    ExternalLink,
    HelpCircle,
    Lock,
    QrCode,
    RefreshCw,
    Store,
    Wallet,
} from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useMemo, useState } from 'react';
import { BackLink } from '@/components/common';
import { FlashAlert } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import type { Application, PaymentChannel } from '@/types/models';

type Props = {
    application: Application;
    channels: PaymentChannel[];
};

type CategoryGroup = {
    key: string;
    title: string;
    subtitle: string;
    badgeText: string;
};

const CATEGORY_GROUPS: CategoryGroup[] = [
    {
        key: 'qris',
        title: 'QRIS',
        subtitle: 'Scan dari semua e-wallet & mobile banking',
        badgeText: 'Instan',
    },
    {
        key: 'virtual_account',
        title: 'Transfer Bank (Virtual Account)',
        subtitle: 'BCA, BNI, BRI, Mandiri, Permata',
        badgeText: 'Otomatis',
    },
    {
        key: 'ewallet',
        title: 'Dompet Digital (E-Wallet)',
        subtitle: 'GoPay, ShopeePay',
        badgeText: 'Instan',
    },
    {
        key: 'retail',
        title: 'Gerai Retail',
        subtitle: 'Bayar tunai di kasir Alfamart atau Indomaret',
        badgeText: 'Tunai',
    },
];

const CHANNEL_BRANDS: Record<
    string,
    { logo: string; short: string; className: string }
> = {
    QRIS: {
        logo: '/images/payments/qris.svg',
        short: 'QRIS',
        className: 'bg-slate-900 text-white',
    },
    BCA_VIRTUAL_ACCOUNT: {
        logo: '/images/payments/bca.svg',
        short: 'BCA',
        className: 'bg-blue-700 text-white',
    },
    BNI_VIRTUAL_ACCOUNT: {
        logo: '/images/payments/bni.svg',
        short: 'BNI',
        className: 'bg-orange-600 text-white',
    },
    BRI_VIRTUAL_ACCOUNT: {
        logo: '/images/payments/bri.svg',
        short: 'BRI',
        className: 'bg-sky-800 text-white',
    },
    MANDIRI_VIRTUAL_ACCOUNT: {
        logo: '/images/payments/mandiri.svg',
        short: 'MDR',
        className: 'bg-amber-400 text-slate-950',
    },
    PERMATA_VIRTUAL_ACCOUNT: {
        logo: '/images/payments/permata.svg',
        short: 'PMT',
        className: 'bg-emerald-700 text-white',
    },
    GOPAY: {
        logo: '/images/payments/gopay.svg',
        short: 'GoPay',
        className: 'bg-sky-600 text-white',
    },
    SHOPEEPAY: {
        logo: '/images/payments/shopeepay.png',
        short: 'SPay',
        className: 'bg-orange-500 text-white',
    },
    ALFAMART: {
        logo: '/images/payments/alfamart.png',
        short: 'ALFA',
        className: 'bg-red-600 text-white',
    },
    INDOMARET: {
        logo: '/images/payments/indomaret.svg',
        short: 'IDM',
        className: 'bg-blue-600 text-white',
    },
};

function PaymentChannelLogo({
    channelCode,
    label,
    size = 'md',
}: {
    channelCode: string;
    label: string;
    size?: 'sm' | 'md' | 'lg';
}) {
    const [failed, setFailed] = useState(false);
    const brand = CHANNEL_BRANDS[channelCode];

    const sizeClass =
        size === 'sm'
            ? 'h-6 w-10 rounded px-1 py-0.5'
            : size === 'lg'
              ? 'h-10 w-16 rounded-lg px-2 py-1.5'
              : 'h-9 w-14 rounded-lg px-1.5 py-1';

    if (!brand || failed) {
        return (
            <span
                className={`inline-flex shrink-0 items-center justify-center font-mono text-[10px] font-extrabold ${sizeClass} ${brand?.className ?? 'bg-blue-700 text-white'}`}
            >
                {brand?.short ?? 'PAY'}
            </span>
        );
    }

    return (
        <span
            className={`inline-flex shrink-0 items-center justify-center border border-slate-200 bg-white ${sizeClass}`}
        >
            <img
                src={brand.logo}
                alt={label}
                onError={() => setFailed(true)}
                className="h-full w-full object-contain"
            />
        </span>
    );
}

function CategoryIcon({ category }: { category: string }) {
    switch (category) {
        case 'qris':
            return <QrCode className="h-5 w-5 text-blue-700" />;
        case 'virtual_account':
            return <Building2 className="h-5 w-5 text-blue-700" />;
        case 'ewallet':
            return <Wallet className="h-5 w-5 text-blue-700" />;
        case 'retail':
            return <Store className="h-5 w-5 text-blue-700" />;
        default:
            return <CreditCard className="h-5 w-5 text-blue-700" />;
    }
}

function formatCountdown(expiresAt: string | null | undefined, nowMs: number) {
    if (!expiresAt) {
        return null;
    }
    const diff = Math.max(
        0,
        Math.floor((new Date(expiresAt).getTime() - nowMs) / 1000),
    );
    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = diff % 60;
    return [hours, minutes, seconds]
        .map((unit) => String(unit).padStart(2, '0'))
        .join(':');
}

function getPaymentSteps(
    actionType: string | null | undefined,
    channelLabel: string,
): string[] {
    if (actionType === 'QR_STRING') {
        return [
            'Buka aplikasi mobile banking atau dompet digital (GoPay, OVO, DANA, ShopeePay, dll).',
            'Pilih menu Scan / Bayar QRIS lalu arahkan kamera ke kode QR di atas (atau unduh gambar QR).',
            'Periksa nominal tagihan lalu masukkan PIN untuk menyelesaikan pembayaran.',
        ];
    }

    if (actionType === 'VIRTUAL_ACCOUNT_NUMBER') {
        return [
            `Buka mobile banking, internet banking, atau ATM sesuai bank (${channelLabel}).`,
            'Pilih menu Transfer > Virtual Account, lalu tempel nomor Virtual Account di atas.',
            'Pastikan nama pemohon dan nominal sesuai, lalu konfirmasi pembayaran.',
        ];
    }

    if (actionType === 'MANDIRI_BILL') {
        return [
            'Buka aplikasi Livin by Mandiri atau ATM Mandiri, lalu pilih menu Bayar > Multipayment.',
            'Masukkan Kode Perusahaan (Biller Code) dan Kode Pembayaran (Bill Key) di atas.',
            'Periksa detail tagihan dan nominal, lalu konfirmasi pembayaran.',
        ];
    }

    if (actionType === 'PAYMENT_CODE') {
        return [
            `Kunjungi gerai ${channelLabel} terdekat sebelum batas waktu berakhir.`,
            'Sampaikan kepada kasir untuk melakukan pembayaran tagihan SIPESAT / Midtrans.',
            'Tunjukkan kode pembayaran di atas, bayar sesuai nominal, dan simpan struk.',
        ];
    }

    return [
        `Klik tombol Buka Aplikasi ${channelLabel} di atas untuk melanjutkan otorisasi.`,
        'Periksa detail tagihan pada aplikasi dan konfirmasi pembayaran dengan PIN Anda.',
        'Setelah berhasil, kembali ke halaman ini jika status belum otomatis diperbarui.',
    ];
}

export default function ApplicationPayment({ application, channels }: Props) {
    const latestPayment = application.latest_payment;
    const hasPendingPayment =
        latestPayment?.status === 'pending' &&
        Boolean(latestPayment.payment_request_id) &&
        Boolean(latestPayment.payment_code || latestPayment.invoice_url);

    const [isChangingMethod, setIsChangingMethod] =
        useState(!hasPendingPayment);
    const [selectedChannel, setSelectedChannel] = useState<string>(
        latestPayment?.payment_channel || channels[0]?.code || 'QRIS',
    );
    const [expandedCategory, setExpandedCategory] = useState<string>(() => {
        const current = channels.find(
            (c) => c.code === (latestPayment?.payment_channel || 'QRIS'),
        );
        return current?.category || 'qris';
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [copiedTarget, setCopiedTarget] = useState<
        'code' | 'biller' | 'amount' | null
    >(null);
    const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
    const [nowMs, setNowMs] = useState(() => Date.now());

    const { start: startPolling, stop: stopPolling } = usePoll(
        4000,
        { only: ['application'] },
        { autoStart: false },
    );

    useEffect(() => {
        if (hasPendingPayment && !isChangingMethod) {
            startPolling();
            return () => stopPolling();
        }
        stopPolling();
    }, [hasPendingPayment, isChangingMethod, startPolling, stopPolling]);

    const amount =
        latestPayment?.amount ?? application.service?.fee_amount ?? 0;

    const channelsByCategory = useMemo(() => {
        const grouped: Record<string, PaymentChannel[]> = {};
        for (const channel of channels) {
            if (!grouped[channel.category]) {
                grouped[channel.category] = [];
            }
            grouped[channel.category].push(channel);
        }
        return grouped;
    }, [channels]);

    const selectedChannelMeta = useMemo(
        () => channels.find((c) => c.code === selectedChannel),
        [channels, selectedChannel],
    );

    const activeChannelMeta = useMemo(
        () =>
            channels.find((c) => c.code === latestPayment?.payment_channel) ?? {
                code: latestPayment?.payment_channel ?? '',
                label:
                    latestPayment?.payment_channel ||
                    latestPayment?.payment_method ||
                    'Pembayaran',
                category: '',
                method: latestPayment?.payment_method ?? '',
                description: '',
            },
        [
            channels,
            latestPayment?.payment_channel,
            latestPayment?.payment_method,
        ],
    );

    useEffect(() => {
        if (hasPendingPayment) {
            setIsChangingMethod(false);
        }
    }, [
        hasPendingPayment,
        latestPayment?.id,
        latestPayment?.payment_request_id,
    ]);

    useEffect(() => {
        if (!hasPendingPayment || !latestPayment?.expires_at) {
            return;
        }
        const timer = setInterval(() => setNowMs(Date.now()), 1000);
        return () => clearInterval(timer);
    }, [hasPendingPayment, latestPayment?.expires_at]);

    useEffect(() => {
        if (
            latestPayment?.action_type === 'QR_STRING' &&
            latestPayment.payment_code
        ) {
            QRCode.toDataURL(latestPayment.payment_code, {
                width: 280,
                margin: 2,
                color: {
                    dark: '#0f172a',
                    light: '#ffffff',
                },
            })
                .then((url) => setQrDataUrl(url))
                .catch(() => setQrDataUrl(null));
        } else {
            setQrDataUrl(null);
        }
    }, [latestPayment?.action_type, latestPayment?.payment_code]);

    const handleCreatePayment = (e: React.FormEvent) => {
        e.preventDefault();
        router.post(
            `/pengajuan/${application.id}/bayar`,
            {
                channel_code: selectedChannel,
            },
            {
                preserveScroll: true,
                onStart: () => setIsSubmitting(true),
                onFinish: () => setIsSubmitting(false),
                onSuccess: () => setIsChangingMethod(false),
            },
        );
    };

    const handleSyncPayment = () => {
        router.post(
            `/pengajuan/${application.id}/cek-pembayaran`,
            {},
            {
                preserveScroll: true,
                onStart: () => setIsSyncing(true),
                onFinish: () => setIsSyncing(false),
            },
        );
    };

    const handleCopy = async (
        value: string,
        target: 'code' | 'biller' | 'amount',
    ) => {
        await navigator.clipboard.writeText(value);
        setCopiedTarget(target);
        setTimeout(() => setCopiedTarget(null), 2000);
    };

    const handleDownloadQr = () => {
        if (!qrDataUrl) {
            return;
        }
        const link = document.createElement('a');
        link.href = qrDataUrl;
        link.download = `QRIS-${application.registration_number}.png`;
        link.click();
    };

    const paymentCode =
        latestPayment?.payment_code || latestPayment?.invoice_url || '';
    const countdown = formatCountdown(latestPayment?.expires_at, nowMs);
    const paymentSteps = getPaymentSteps(
        latestPayment?.action_type,
        activeChannelMeta.label,
    );

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Pengajuan Saya', href: '/pengajuan' },
                {
                    title: application.registration_number,
                    href: `/pengajuan/${application.id}`,
                },
                {
                    title: 'Pembayaran',
                    href: `/pengajuan/${application.id}/pembayaran`,
                },
            ]}
        >
            <Head
                title={`Pembayaran ${application.registration_number} — SIPESAT`}
            />

            <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <BackLink
                        href={`/pengajuan/${application.id}`}
                        label="Kembali ke Detail Permohonan"
                    />
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
                        <Lock className="h-3.5 w-3.5" />
                        <span>Pembayaran Terenkripsi & Otomatis</span>
                    </div>
                </div>

                <FlashAlert />

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                    <div className="order-2 space-y-6 lg:order-1 lg:col-span-8">
                        {hasPendingPayment && !isChangingMethod ? (
                            <div className="rounded-2xl border border-slate-200 bg-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                                <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl border-b border-slate-100 bg-blue-50/70 px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <PaymentChannelLogo
                                            channelCode={activeChannelMeta.code}
                                            label={activeChannelMeta.label}
                                            size="lg"
                                        />
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">
                                                {activeChannelMeta.label}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                Selesaikan pembayaran sebelum
                                                batas waktu berakhir
                                            </p>
                                        </div>
                                    </div>

                                    {countdown && (
                                        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-amber-900">
                                            <Clock className="h-4 w-4 text-amber-700" />
                                            <div className="text-right">
                                                <p className="text-[10px] font-semibold tracking-wider text-amber-700 uppercase">
                                                    Batas Waktu
                                                </p>
                                                <p className="font-mono text-sm font-extrabold">
                                                    {countdown}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-6 p-6 sm:p-7">
                                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3.5">
                                        <div>
                                            <p className="text-xs text-slate-500">
                                                Total yang Harus Dibayar
                                            </p>
                                            <p className="text-xl font-extrabold text-blue-700 sm:text-2xl">
                                                Rp{' '}
                                                {amount.toLocaleString('id-ID')}
                                            </p>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                handleCopy(
                                                    String(amount),
                                                    'amount',
                                                )
                                            }
                                            className="bg-white text-xs"
                                        >
                                            {copiedTarget === 'amount' ? (
                                                <>
                                                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                                                    <span>Nominal Disalin</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="h-3.5 w-3.5" />
                                                    <span>Salin Nominal</span>
                                                </>
                                            )}
                                        </Button>
                                    </div>

                                    {latestPayment?.action_type ===
                                        'QR_STRING' && (
                                        <div className="flex flex-col items-center space-y-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-6 text-center">
                                            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                                                <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                                                    <span className="font-mono text-xs font-extrabold tracking-wider text-slate-900">
                                                        QRIS
                                                    </span>
                                                    <span className="text-[11px] font-medium text-slate-500">
                                                        SIPESAT
                                                    </span>
                                                </div>
                                                {qrDataUrl ? (
                                                    <img
                                                        src={qrDataUrl}
                                                        alt="Kode QR Pembayaran QRIS"
                                                        className="h-56 w-56 object-contain"
                                                    />
                                                ) : (
                                                    <div className="flex h-56 w-56 items-center justify-center text-xs text-slate-400">
                                                        Menyiapkan kode QR...
                                                    </div>
                                                )}
                                            </div>

                                            {qrDataUrl && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={handleDownloadQr}
                                                    className="rounded-full bg-white text-xs"
                                                >
                                                    <Download className="h-3.5 w-3.5" />
                                                    <span>Unduh Kode QRIS</span>
                                                </Button>
                                            )}
                                        </div>
                                    )}

                                    {latestPayment?.action_type ===
                                        'MANDIRI_BILL' &&
                                        (() => {
                                            const [billerCode, billKey] =
                                                paymentCode.includes(':')
                                                    ? paymentCode.split(':')
                                                    : ['70012', paymentCode];
                                            return (
                                                <div className="grid gap-3 sm:grid-cols-2">
                                                    <div className="rounded-2xl border-2 border-blue-200 bg-blue-50/50 p-4">
                                                        <p className="text-xs font-semibold text-blue-800">
                                                            Kode Perusahaan
                                                            (Biller Code)
                                                        </p>
                                                        <div className="mt-2 flex items-center justify-between gap-2">
                                                            <span className="font-mono text-2xl font-extrabold tracking-wider text-slate-900 select-all">
                                                                {billerCode}
                                                            </span>
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    handleCopy(
                                                                        billerCode,
                                                                        'biller',
                                                                    )
                                                                }
                                                                className="bg-white text-xs"
                                                            >
                                                                {copiedTarget ===
                                                                'biller' ? (
                                                                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                                                                ) : (
                                                                    <Copy className="h-3.5 w-3.5" />
                                                                )}
                                                            </Button>
                                                        </div>
                                                    </div>
                                                    <div className="rounded-2xl border-2 border-blue-200 bg-blue-50/50 p-4">
                                                        <p className="text-xs font-semibold text-blue-800">
                                                            Kode Pembayaran
                                                            (Bill Key)
                                                        </p>
                                                        <div className="mt-2 flex items-center justify-between gap-2">
                                                            <span className="font-mono text-2xl font-extrabold tracking-wider text-slate-900 select-all">
                                                                {billKey}
                                                            </span>
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                onClick={() =>
                                                                    handleCopy(
                                                                        billKey,
                                                                        'code',
                                                                    )
                                                                }
                                                                className="rounded-full bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700"
                                                            >
                                                                {copiedTarget ===
                                                                'code' ? (
                                                                    <Check className="h-3.5 w-3.5" />
                                                                ) : (
                                                                    <Copy className="h-3.5 w-3.5" />
                                                                )}
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })()}

                                    {(latestPayment?.action_type ===
                                        'VIRTUAL_ACCOUNT_NUMBER' ||
                                        latestPayment?.action_type ===
                                            'PAYMENT_CODE') && (
                                        <div className="rounded-2xl border-2 border-blue-200 bg-blue-50/50 p-5">
                                            <p className="text-xs font-semibold text-blue-800">
                                                {latestPayment.action_type ===
                                                'VIRTUAL_ACCOUNT_NUMBER'
                                                    ? `Nomor Virtual Account (${activeChannelMeta.label})`
                                                    : `Kode Pembayaran (${activeChannelMeta.label})`}
                                            </p>
                                            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                                                <span className="font-mono text-2xl font-extrabold tracking-wider text-slate-900 select-all sm:text-3xl">
                                                    {paymentCode}
                                                </span>
                                                <Button
                                                    type="button"
                                                    onClick={() =>
                                                        handleCopy(
                                                            paymentCode,
                                                            'code',
                                                        )
                                                    }
                                                    className="rounded-full bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700"
                                                >
                                                    {copiedTarget === 'code' ? (
                                                        <>
                                                            <Check className="h-3.5 w-3.5" />
                                                            <span>
                                                                Tersalin
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Copy className="h-3.5 w-3.5" />
                                                            <span>
                                                                Salin Nomor
                                                            </span>
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    {(latestPayment?.action_type ===
                                        'WEB_URL' ||
                                        latestPayment?.action_type ===
                                            'DEEPLINK_URL') && (
                                        <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5">
                                            <p className="text-sm font-bold text-slate-900">
                                                Lanjutkan ke Aplikasi{' '}
                                                {activeChannelMeta.label}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-600">
                                                Tekan tombol di bawah untuk
                                                membuka halaman otorisasi{' '}
                                                {activeChannelMeta.label}.
                                            </p>
                                            <div className="mt-4">
                                                <Button
                                                    asChild
                                                    className="rounded-full bg-blue-600 px-6 text-xs font-semibold text-white shadow-[3px_4px_0_0_#1e3a8a] hover:bg-blue-700"
                                                >
                                                    <a
                                                        href={paymentCode}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                        <span>
                                                            Bayar via{' '}
                                                            {
                                                                activeChannelMeta.label
                                                            }
                                                        </span>
                                                    </a>
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    {latestPayment?.payment_channel === 'OVO' &&
                                        !latestPayment?.action_type && (
                                            <div className="rounded-2xl border border-purple-200 bg-purple-50/60 p-5">
                                                <p className="text-sm font-bold text-purple-950">
                                                    Cek Notifikasi di Aplikasi
                                                    OVO
                                                </p>
                                                <p className="mt-1 text-xs text-purple-800">
                                                    Permintaan pembayaran telah
                                                    dikirim ke aplikasi OVO
                                                    Anda. Buka aplikasi OVO dan
                                                    konfirmasi dalam 55 detik.
                                                </p>
                                            </div>
                                        )}

                                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                        <div className="mb-2.5 flex items-center gap-2">
                                            <HelpCircle className="h-4 w-4 text-blue-700" />
                                            <p className="text-xs font-bold text-slate-900">
                                                Cara Pembayaran
                                            </p>
                                        </div>
                                        <ol className="list-inside list-decimal space-y-1.5 text-xs leading-relaxed text-slate-600">
                                            {paymentSteps.map((step) => (
                                                <li key={step}>{step}</li>
                                            ))}
                                        </ol>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <Button
                                                type="button"
                                                disabled={isSyncing}
                                                onClick={handleSyncPayment}
                                                className="rounded-full bg-blue-600 px-6 text-xs font-semibold text-white shadow-[3px_4px_0_0_#1e3a8a] hover:bg-blue-700"
                                            >
                                                <RefreshCw
                                                    className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`}
                                                />
                                                <span>
                                                    {isSyncing
                                                        ? 'Memeriksa Status...'
                                                        : 'Saya Sudah Bayar (Cek Status)'}
                                                </span>
                                            </Button>

                                            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                                                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                                                Memantau status otomatis
                                            </span>
                                        </div>

                                        <Button
                                            type="button"
                                            variant="ghost"
                                            onClick={() =>
                                                setIsChangingMethod(true)
                                            }
                                            className="rounded-full text-xs text-slate-600 hover:text-slate-900"
                                        >
                                            Ganti Metode Pembayaran
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <form
                                onSubmit={handleCreatePayment}
                                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-7"
                            >
                                <div className="space-y-1 border-b border-slate-100 pb-4">
                                    <h1 className="text-lg font-extrabold text-slate-900">
                                        Pilih Metode Pembayaran
                                    </h1>
                                    <p className="text-xs text-slate-500">
                                        Klik salah satu kategori di bawah untuk
                                        memilih metode pembayaran yang Anda
                                        inginkan.
                                    </p>
                                </div>

                                <div className="mt-5 space-y-3">
                                    {CATEGORY_GROUPS.map((group) => {
                                        const groupChannels =
                                            channelsByCategory[group.key] ?? [];
                                        if (groupChannels.length === 0) {
                                            return null;
                                        }
                                        const isExpanded =
                                            expandedCategory === group.key;
                                        const hasSelectedInGroup =
                                            groupChannels.some(
                                                (c) =>
                                                    c.code === selectedChannel,
                                            );

                                        return (
                                            <div
                                                key={group.key}
                                                className={`overflow-hidden rounded-xl border transition ${
                                                    hasSelectedInGroup
                                                        ? 'border-blue-600 ring-1 ring-blue-600/20'
                                                        : 'border-slate-200'
                                                }`}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setExpandedCategory(
                                                            isExpanded
                                                                ? ''
                                                                : group.key,
                                                        );
                                                        if (
                                                            groupChannels.length ===
                                                            1
                                                        ) {
                                                            setSelectedChannel(
                                                                groupChannels[0]
                                                                    .code,
                                                            );
                                                        }
                                                    }}
                                                    className="flex w-full items-center justify-between gap-3 bg-slate-50/70 px-4 py-3.5 text-left transition hover:bg-slate-100/70"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                                                            <CategoryIcon
                                                                category={
                                                                    group.key
                                                                }
                                                            />
                                                        </div>
                                                        <div>
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span className="text-sm font-bold text-slate-900">
                                                                    {
                                                                        group.title
                                                                    }
                                                                </span>
                                                                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                                                                    {
                                                                        group.badgeText
                                                                    }
                                                                </span>
                                                            </div>
                                                            <p className="text-xs text-slate-500">
                                                                {group.subtitle}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <div className="hidden items-center gap-1.5 sm:flex">
                                                            {groupChannels
                                                                .slice(0, 3)
                                                                .map((ch) => (
                                                                    <PaymentChannelLogo
                                                                        key={
                                                                            ch.code
                                                                        }
                                                                        channelCode={
                                                                            ch.code
                                                                        }
                                                                        label={
                                                                            ch.label
                                                                        }
                                                                        size="sm"
                                                                    />
                                                                ))}
                                                            {groupChannels.length >
                                                                3 && (
                                                                <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700">
                                                                    +
                                                                    {groupChannels.length -
                                                                        3}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <ChevronDown
                                                            className={`h-4 w-4 text-slate-500 transition-transform ${
                                                                isExpanded
                                                                    ? 'rotate-180'
                                                                    : ''
                                                            }`}
                                                        />
                                                    </div>
                                                </button>

                                                {isExpanded && (
                                                    <div className="grid grid-cols-1 gap-2.5 border-t border-slate-100 bg-white p-4 sm:grid-cols-2">
                                                        {groupChannels.map(
                                                            (channel) => {
                                                                const isSelected =
                                                                    selectedChannel ===
                                                                    channel.code;

                                                                return (
                                                                    <button
                                                                        key={
                                                                            channel.code
                                                                        }
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setSelectedChannel(
                                                                                channel.code,
                                                                            )
                                                                        }
                                                                        className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition ${
                                                                            isSelected
                                                                                ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20'
                                                                                : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                                                                        }`}
                                                                    >
                                                                        <div className="flex min-w-0 items-center gap-3">
                                                                            <PaymentChannelLogo
                                                                                channelCode={
                                                                                    channel.code
                                                                                }
                                                                                label={
                                                                                    channel.label
                                                                                }
                                                                            />
                                                                            <div className="min-w-0">
                                                                                <p className="truncate text-sm font-bold text-slate-900">
                                                                                    {
                                                                                        channel.label
                                                                                    }
                                                                                </p>
                                                                                <p className="truncate text-[11px] text-slate-500">
                                                                                    {
                                                                                        channel.description
                                                                                    }
                                                                                </p>
                                                                            </div>
                                                                        </div>

                                                                        <div
                                                                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                                                                isSelected
                                                                                    ? 'border-blue-600 bg-blue-600 text-white'
                                                                                    : 'border-slate-300 bg-white'
                                                                            }`}
                                                                        >
                                                                            {isSelected && (
                                                                                <Check className="h-3 w-3" />
                                                                            )}
                                                                        </div>
                                                                    </button>
                                                                );
                                                            },
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                                    <div className="text-xs text-slate-500">
                                        Metode dipilih:{' '}
                                        <strong className="text-slate-900">
                                            {selectedChannelMeta?.label ??
                                                selectedChannel}
                                        </strong>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3">
                                        {hasPendingPayment && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                onClick={() =>
                                                    setIsChangingMethod(false)
                                                }
                                                className="rounded-full text-xs text-slate-600"
                                            >
                                                Batal
                                            </Button>
                                        )}

                                        <Button
                                            type="submit"
                                            disabled={
                                                isSubmitting || !selectedChannel
                                            }
                                            className="rounded-full bg-blue-600 px-6 text-xs font-semibold text-white shadow-[3px_4px_0_0_#1e3a8a] hover:bg-blue-700"
                                        >
                                            <span>
                                                {isSubmitting
                                                    ? 'Menyiapkan Pembayaran...'
                                                    : `Bayar Sekarang — Rp ${amount.toLocaleString('id-ID')}`}
                                            </span>
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </div>
                            </form>
                        )}
                    </div>

                    <div className="order-1 space-y-4 lg:sticky lg:top-6 lg:order-2 lg:col-span-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                                <h2 className="text-sm font-bold text-slate-900">
                                    Ringkasan Tagihan
                                </h2>
                                <span className="rounded-full bg-orange-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-orange-800 uppercase">
                                    {latestPayment?.status === 'expired'
                                        ? 'Kedaluwarsa'
                                        : 'Menunggu'}
                                </span>
                            </div>

                            <div className="mt-4 space-y-2.5 text-xs">
                                <div>
                                    <p className="text-slate-500">Layanan</p>
                                    <p className="mt-0.5 text-sm font-bold text-slate-900">
                                        {application.service?.name}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-1">
                                    <span className="text-slate-500">
                                        No. Registrasi
                                    </span>
                                    <span className="font-mono font-bold text-slate-900">
                                        {application.registration_number}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-slate-500">
                                        Biaya Layanan
                                    </span>
                                    <span className="font-semibold text-slate-900">
                                        Rp {amount.toLocaleString('id-ID')}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-slate-500">
                                        Biaya Admin
                                    </span>
                                    <span className="font-semibold text-emerald-700">
                                        Gratis (Rp 0)
                                    </span>
                                </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                                <span className="text-xs font-bold text-slate-700">
                                    Total Pembayaran
                                </span>
                                <span className="text-xl font-extrabold text-blue-700">
                                    Rp {amount.toLocaleString('id-ID')}
                                </span>
                            </div>

                            <div className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50/70 p-3 text-[11px] leading-relaxed text-blue-900">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                                <span>
                                    Setelah pembayaran lunas, permohonan
                                    otomatis masuk ke antrean verifikasi
                                    petugas.
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
