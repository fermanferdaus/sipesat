import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    Clock,
    CreditCard,
    FileText,
    Filter,
    RefreshCw,
    RotateCcw,
    Wallet,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { PageHeader, Pagination, SearchInput } from '@/components/common';
import { FlashAlert } from '@/components/feedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    generatePaymentReportPdf,
    type PaymentReportExportItem,
} from '@/features/admin';
import { useInertiaSearch } from '@/hooks';
import AppLayout from '@/layouts/app-layout';
import { unwrapData } from '@/lib/utils';
import {
    PAYMENT_CHANNEL_LABELS,
    PAYMENT_METHOD_LABELS,
    type LaravelPaginator,
    type Payment,
} from '@/types/models';

type PaymentRow = Payment & {
    application?: {
        id: number;
        registration_number: string;
        status: string;
        service?: { id: number; code: string; name: string };
    };
    user?: { id: number; name: string; email: string };
};

type Summary = {
    total_transactions: number;
    paid_count: number;
    paid_revenue: number;
    pending_count: number;
    pending_amount: number;
    expired_or_failed_count: number;
    by_method: Array<{ method: string; count: number; revenue: number }>;
    by_service: Array<{ service: string; count: number; revenue: number }>;
};

type Props = {
    summary: Summary;
    payments: PaymentRow[] | LaravelPaginator<PaymentRow>;
    exportPayments: PaymentReportExportItem[];
    services: Array<{ id: number; code: string; name: string }>;
    filters: {
        from?: string;
        to?: string;
        status?: string;
        method?: string;
        service_id?: string;
        search?: string;
    };
};

const PAYMENT_STATUS_BADGES: Record<
    string,
    { label: string; className: string }
> = {
    paid: {
        label: 'Lunas',
        className: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    },
    pending: {
        label: 'Menunggu Pembayaran',
        className: 'bg-amber-100 text-amber-800 border-amber-200',
    },
    expired: {
        label: 'Kedaluwarsa',
        className: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    failed: {
        label: 'Gagal',
        className: 'bg-red-100 text-red-700 border-red-200',
    },
};

const METHOD_LABELS: Record<string, string> = {
    QRIS: 'QRIS',
    VIRTUAL_ACCOUNT: 'Virtual Account',
    EWALLET: 'E-Wallet',
    OVER_THE_COUNTER: 'Gerai Retail',
};

export default function AdminPaymentsIndex({
    summary,
    payments,
    exportPayments,
    services,
    filters,
}: Props) {
    const page = usePage<any>();
    const authUser = page.props.auth?.user;
    const isStaff = authUser?.role === 'petugas';
    const basePath = isStaff ? '/petugas/pembayaran' : '/admin/pembayaran';
    const dashboardPath = isStaff ? '/petugas/dashboard' : '/admin/dashboard';
    const roleTitle = isStaff ? 'Petugas' : 'Admin';

    const [from, setFrom] = useState(filters.from ?? '');
    const [to, setTo] = useState(filters.to ?? '');
    const [status, setStatus] = useState(filters.status ?? 'paid');
    const [method, setMethod] = useState(filters.method ?? '');
    const [serviceId, setServiceId] = useState(filters.service_id ?? '');
    const [search, setSearch] = useState(filters.search ?? '');
    const [syncingId, setSyncingId] = useState<number | null>(null);
    const [isPrinting, setIsPrinting] = useState(false);

    const paymentList = unwrapData(payments);
    const paginationLinks =
        payments && 'links' in payments ? payments.links : undefined;

    const { isSearching, submitNow, resetQuery } = useInertiaSearch({
        url: basePath,
        search,
        filters: {
            from: from || undefined,
            to: to || undefined,
            status: status || 'paid',
            method: method && method !== 'all' ? method : undefined,
            service_id:
                serviceId && serviceId !== 'all' ? serviceId : undefined,
        },
        only: ['summary', 'payments', 'exportPayments', 'filters'],
        preserveAllValues: true,
    });

    const handleReset = () => {
        setFrom('');
        setTo('');
        setStatus('paid');
        setMethod('');
        setServiceId('');
        setSearch('');
        resetQuery();
    };

    const handleSyncPayment = (paymentId: number) => {
        router.post(
            `/petugas/pembayaran/${paymentId}/cek-status`,
            {},
            {
                preserveScroll: true,
                onStart: () => setSyncingId(paymentId),
                onFinish: () => setSyncingId(null),
            },
        );
    };

    const handlePrint = async () => {
        setIsPrinting(true);
        try {
            await generatePaymentReportPdf({
                payments: exportPayments,
                from,
                to,
                roleTitle,
                signerName: authUser?.name || roleTitle,
            });
        } finally {
            setIsPrinting(false);
        }
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: roleTitle, href: dashboardPath },
                { title: 'Laporan Pembayaran', href: basePath },
            ]}
        >
            <Head title="Laporan Pembayaran — SIPESAT" />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <PageHeader
                    eyebrow="Rekapitulasi Transaksi"
                    title="Laporan & Monitoring Pembayaran"
                    description="Pantau pendapatan layanan berbayar, status transaksi pemohon, dan cetak rekapitulasi pembayaran."
                    actions={
                        <Button
                            type="button"
                            size="sm"
                            disabled={isPrinting}
                            onClick={handlePrint}
                            className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-blue-700 shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none"
                        >
                            <FileText className="h-4 w-4 text-blue-700" />
                            <span>
                                {isPrinting
                                    ? 'Menyiapkan PDF...'
                                    : 'Cetak Laporan PDF'}
                            </span>
                        </Button>
                    }
                />

                <FlashAlert />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border-2 border-blue-600 bg-blue-50/70 p-5 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold tracking-wider text-blue-900 uppercase">
                                Pendapatan Lunas
                            </span>
                            <Wallet className="h-4 w-4 text-blue-700" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-blue-700">
                            Rp {summary.paid_revenue.toLocaleString('id-ID')}
                        </p>
                        <p className="mt-1 text-xs text-blue-950/70">
                            Dari {summary.paid_count} transaksi lunas
                        </p>
                    </div>

                    <div className="rounded-2xl border-2 border-emerald-600 bg-emerald-50/70 p-5 shadow-[8px_8px_0_0_rgba(5,150,105,0.15)]">
                        <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold tracking-wider text-emerald-800 uppercase">
                                Transaksi Lunas
                            </span>
                            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-emerald-900">
                            {summary.paid_count}
                        </p>
                        <p className="mt-1 text-xs text-emerald-700">
                            Total {summary.total_transactions} transaksi
                            tercatat
                        </p>
                    </div>

                    <div className="rounded-2xl border-2 border-amber-500 bg-amber-50/70 p-5 shadow-[8px_8px_0_0_rgba(245,158,11,0.15)]">
                        <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold tracking-wider text-amber-800 uppercase">
                                Menunggu Bayar
                            </span>
                            <Clock className="h-4 w-4 text-amber-700" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-amber-900">
                            {summary.pending_count}
                        </p>
                        <p className="mt-1 text-xs text-amber-800">
                            Senilai Rp{' '}
                            {summary.pending_amount.toLocaleString('id-ID')}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                        <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold tracking-wider text-slate-500 uppercase">
                                Kedaluwarsa / Gagal
                            </span>
                            <XCircle className="h-4 w-4 text-slate-400" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-slate-800">
                            {summary.expired_or_failed_count}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Tagihan melewati batas waktu
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                    <div className="grid gap-3 md:grid-cols-6">
                        <div className="md:col-span-2">
                            <SearchInput
                                value={search}
                                onChange={setSearch}
                                onEnter={submitNow}
                                isLoading={isSearching}
                                placeholder="Cari no. registrasi, ID referensi, atau pemohon..."
                            />
                        </div>

                        <Input
                            type="date"
                            value={from}
                            onChange={(e) => setFrom(e.target.value)}
                            aria-label="Dari tanggal"
                        />

                        <Input
                            type="date"
                            value={to}
                            onChange={(e) => setTo(e.target.value)}
                            aria-label="Sampai tanggal"
                        />

                        <Select
                            value={status || 'paid'}
                            onValueChange={(value) => setStatus(value)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Status Pembayaran" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="paid">
                                    Lunas (Default)
                                </SelectItem>
                                <SelectItem value="pending">
                                    Menunggu Pembayaran
                                </SelectItem>
                                <SelectItem value="expired">
                                    Kedaluwarsa
                                </SelectItem>
                                <SelectItem value="failed">Gagal</SelectItem>
                                <SelectItem value="all">
                                    Semua Status
                                </SelectItem>
                            </SelectContent>
                        </Select>

                        <Select
                            value={method || 'all'}
                            onValueChange={(value) => setMethod(value)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Semua Metode" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    Semua Metode
                                </SelectItem>
                                <SelectItem value="QRIS">QRIS</SelectItem>
                                <SelectItem value="VIRTUAL_ACCOUNT">
                                    Virtual Account
                                </SelectItem>
                                <SelectItem value="EWALLET">
                                    E-Wallet
                                </SelectItem>
                                <SelectItem value="OVER_THE_COUNTER">
                                    Gerai Retail
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="w-full sm:w-64">
                            <Select
                                value={serviceId || 'all'}
                                onValueChange={(value) => setServiceId(value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Semua Layanan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Layanan
                                    </SelectItem>
                                    {services.map((srv) => (
                                        <SelectItem
                                            key={srv.id}
                                            value={String(srv.id)}
                                        >
                                            {srv.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => submitNow()}
                                className="gap-1.5 text-xs"
                            >
                                <Filter className="h-3.5 w-3.5" />
                                <span>Terapkan</span>
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleReset}
                                className="gap-1.5 text-xs text-slate-600"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>Reset</span>
                            </Button>
                        </div>
                    </div>
                </div>

                {(summary.by_method.length > 0 ||
                    summary.by_service.length > 0) && (
                    <div className="grid gap-6 lg:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                            <h2 className="border-b border-slate-100 pb-3 text-sm font-bold text-slate-900">
                                Rekap per Metode Pembayaran
                            </h2>
                            <div className="mt-4 space-y-2.5">
                                {summary.by_method.map((item) => (
                                    <div
                                        key={item.method}
                                        className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 text-xs"
                                    >
                                        <div>
                                            <p className="font-bold text-slate-900">
                                                {METHOD_LABELS[item.method] ??
                                                    item.method}
                                            </p>
                                            <p className="text-slate-500">
                                                {item.count} transaksi
                                            </p>
                                        </div>
                                        <span className="font-mono font-bold text-blue-700">
                                            Rp{' '}
                                            {item.revenue.toLocaleString(
                                                'id-ID',
                                            )}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                            <h2 className="border-b border-slate-100 pb-3 text-sm font-bold text-slate-900">
                                Rekap per Layanan Berbayar
                            </h2>
                            <div className="mt-4 space-y-2.5">
                                {summary.by_service.map((item) => (
                                    <div
                                        key={item.service}
                                        className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 text-xs"
                                    >
                                        <div>
                                            <p className="font-bold text-slate-900">
                                                {item.service}
                                            </p>
                                            <p className="text-slate-500">
                                                {item.count} transaksi
                                            </p>
                                        </div>
                                        <span className="font-mono font-bold text-blue-700">
                                            Rp{' '}
                                            {item.revenue.toLocaleString(
                                                'id-ID',
                                            )}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                    <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                        <div className="flex items-center gap-2">
                            <CreditCard className="h-4 w-4 text-blue-700" />
                            <h2 className="text-sm font-bold text-slate-900">
                                Riwayat Transaksi Pembayaran
                            </h2>
                        </div>
                        <span className="text-xs text-slate-500">
                            {paymentList.length} data ditampilkan
                        </span>
                    </div>

                    {paymentList.length === 0 ? (
                        <div className="p-10 text-center text-sm text-slate-500">
                            Belum ada transaksi pembayaran yang sesuai filter.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                                    <tr>
                                        <th className="px-5 py-3.5">
                                            Referensi & Permohonan
                                        </th>
                                        <th className="px-5 py-3.5">Pemohon</th>
                                        <th className="px-5 py-3.5">Layanan</th>
                                        <th className="px-5 py-3.5">Metode</th>
                                        <th className="px-5 py-3.5">Nominal</th>
                                        <th className="px-5 py-3.5">Status</th>
                                        <th className="px-5 py-3.5 text-right">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {paymentList.map((payment) => {
                                        const badge = PAYMENT_STATUS_BADGES[
                                            payment.status
                                        ] ?? {
                                            label: payment.status,
                                            className:
                                                'bg-slate-100 text-slate-700',
                                        };

                                        return (
                                            <tr
                                                key={payment.id}
                                                className="hover:bg-slate-50/60"
                                            >
                                                <td className="px-5 py-3.5">
                                                    <p className="font-mono font-bold text-slate-900">
                                                        {payment.external_id}
                                                    </p>
                                                    {payment.application && (
                                                        <Link
                                                            href={`/petugas/pengajuan/${payment.application.id}`}
                                                            className="mt-0.5 inline-block font-mono text-[11px] font-semibold text-blue-700 hover:underline"
                                                        >
                                                            {
                                                                payment
                                                                    .application
                                                                    .registration_number
                                                            }
                                                        </Link>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <p className="font-semibold text-slate-900">
                                                        {payment.user?.name ??
                                                            '-'}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {payment.user?.email ??
                                                            ''}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-3.5 font-medium text-slate-700">
                                                    {payment.application
                                                        ?.service?.name ?? '-'}
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <p className="font-semibold text-slate-800">
                                                        {(payment.payment_channel &&
                                                            PAYMENT_CHANNEL_LABELS[
                                                                payment
                                                                    .payment_channel
                                                            ]) ||
                                                            (payment.payment_method &&
                                                                PAYMENT_METHOD_LABELS[
                                                                    payment
                                                                        .payment_method
                                                                ]) ||
                                                            payment.payment_method ||
                                                            '-'}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {(payment.payment_method &&
                                                            PAYMENT_METHOD_LABELS[
                                                                payment
                                                                    .payment_method
                                                            ]) ??
                                                            ''}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-3.5 font-mono font-bold text-slate-900">
                                                    Rp{' '}
                                                    {payment.amount.toLocaleString(
                                                        'id-ID',
                                                    )}
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <Badge
                                                        variant="outline"
                                                        className={
                                                            badge.className
                                                        }
                                                    >
                                                        {badge.label}
                                                    </Badge>
                                                    {payment.paid_at && (
                                                        <p className="mt-1 text-[10px] text-slate-500">
                                                            {new Date(
                                                                payment.paid_at,
                                                            ).toLocaleString(
                                                                'id-ID',
                                                            )}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        {payment.status ===
                                                            'pending' && (
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                disabled={
                                                                    syncingId ===
                                                                    payment.id
                                                                }
                                                                onClick={() =>
                                                                    handleSyncPayment(
                                                                        payment.id,
                                                                    )
                                                                }
                                                                className="h-8 gap-1 text-[11px]"
                                                            >
                                                                <RefreshCw
                                                                    className={`h-3 w-3 ${syncingId === payment.id ? 'animate-spin' : ''}`}
                                                                />
                                                                <span>
                                                                    Cek Status
                                                                </span>
                                                            </Button>
                                                        )}
                                                        {payment.application && (
                                                            <Button
                                                                asChild
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 text-[11px] text-blue-700"
                                                            >
                                                                <Link
                                                                    href={`/petugas/pengajuan/${payment.application.id}`}
                                                                >
                                                                    Detail
                                                                </Link>
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {paginationLinks && paginationLinks.length > 3 && (
                        <div className="border-t border-slate-100 px-6 py-4">
                            <Pagination links={paginationLinks} />
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
