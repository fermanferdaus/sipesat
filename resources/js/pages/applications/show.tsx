import { Head, Link, router, usePage, usePoll } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    CreditCard,
    ExternalLink,
    FileCheck2,
    FileDown,
    MapPin,
    RefreshCw,
    RotateCcw,
    Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
    BackLink,
    ConfirmModal,
    DocumentPreviewList,
} from '@/components/common';
import { FlashAlert } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import {
    ApplicationResubmitForm,
    ApplicationStatusTimeline,
    generateApplicationReceiptPdf,
} from '@/features/applications';
import AppLayout from '@/layouts/app-layout';
import {
    formatPaymentMethodLabel,
    STATUS_LABELS,
    type Application,
    type ApplicationStatus,
} from '@/types/models';

type Props = {
    application: Application;
    profile?: {
        full_name: string;
        nik: string;
        phone?: string;
        address?: string;
    } | null;
};

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

export default function ShowApplication({ application, profile }: Props) {
    const { auth } = usePage().props;
    const [isResubmitting, setIsResubmitting] = useState(false);
    const [isPrintingReceipt, setIsPrintingReceipt] = useState(false);
    const [isCancelOpen, setIsCancelOpen] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);
    const [isSyncingPayment, setIsSyncingPayment] = useState(false);
    const canResubmit = application.status === 'needs_correction';
    const canCancel =
        application.status === 'draft' ||
        application.status === 'awaiting_payment' ||
        application.status === 'pending_verification' ||
        application.status === 'needs_correction';
    const canDownloadReceipt =
        application.status === 'ready_for_pickup' ||
        application.status === 'picked_up';
    const latestPayment = application.latest_payment;
    const isAwaitingPayment = application.status === 'awaiting_payment';

    const { start: startPaymentPoll, stop: stopPaymentPoll } = usePoll(
        5000,
        { only: ['application'] },
        { autoStart: false },
    );

    useEffect(() => {
        if (isAwaitingPayment && latestPayment?.status === 'pending') {
            startPaymentPoll();
            return () => stopPaymentPoll();
        }
        stopPaymentPoll();
    }, [
        isAwaitingPayment,
        latestPayment?.status,
        startPaymentPoll,
        stopPaymentPoll,
    ]);

    const handleSyncPayment = () => {
        router.post(
            `/pengajuan/${application.id}/cek-pembayaran`,
            {},
            {
                preserveScroll: true,
                onStart: () => setIsSyncingPayment(true),
                onFinish: () => setIsSyncingPayment(false),
            },
        );
    };

    const handleDownloadReceipt = async () => {
        setIsPrintingReceipt(true);
        try {
            await generateApplicationReceiptPdf(
                application,
                auth?.user?.name || 'Masyarakat',
                profile,
            );
        } finally {
            setIsPrintingReceipt(false);
        }
    };

    const confirmCancel = () => {
        router.post(
            `/pengajuan/${application.id}/batalkan`,
            {},
            {
                onStart: () => setIsCancelling(true),
                onFinish: () => setIsCancelling(false),
                onSuccess: () => setIsCancelOpen(false),
            },
        );
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Pengajuan Saya', href: '/pengajuan' },
                {
                    title: application.registration_number,
                    href: `/pengajuan/${application.id}`,
                },
            ]}
        >
            <Head
                title={`Permohonan ${application.registration_number} — SIPESAT`}
            />

            <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <BackLink
                        href="/pengajuan"
                        label="Kembali ke Daftar Pengajuan"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                        {canCancel && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setIsCancelOpen(true)}
                                className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Batalkan Permohonan</span>
                            </Button>
                        )}
                        {canDownloadReceipt && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isPrintingReceipt}
                                onClick={handleDownloadReceipt}
                            >
                                <FileDown className="h-3.5 w-3.5" />
                                <span>
                                    {isPrintingReceipt
                                        ? 'Menyiapkan PDF...'
                                        : 'Cetak Bukti Pengambilan (PDF)'}
                                </span>
                            </Button>
                        )}
                    </div>
                </div>

                <FlashAlert />

                {(isAwaitingPayment || latestPayment) && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-7">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <CreditCard className="h-4 w-4 text-blue-700" />
                                    <h2 className="text-sm font-bold text-slate-900">
                                        Pembayaran Layanan
                                    </h2>
                                    {latestPayment?.status === 'paid' && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-emerald-800 uppercase">
                                            <CheckCircle2 className="h-3 w-3" />
                                            Lunas
                                        </span>
                                    )}
                                    {isAwaitingPayment && (
                                        <span className="rounded-full bg-orange-100 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-orange-800 uppercase">
                                            {latestPayment?.status === 'expired'
                                                ? 'Tagihan Kedaluwarsa'
                                                : 'Menunggu Pembayaran'}
                                        </span>
                                    )}
                                </div>
                                <p className="text-lg font-extrabold text-blue-700">
                                    Rp{' '}
                                    {(
                                        latestPayment?.amount ??
                                        application.service?.fee_amount ??
                                        0
                                    ).toLocaleString('id-ID')}
                                </p>
                                {latestPayment?.status === 'paid' ? (
                                    <p className="text-xs text-slate-600">
                                        Dibayar melalui{' '}
                                        <strong className="text-slate-900">
                                            {formatPaymentMethodLabel(
                                                latestPayment.payment_method,
                                                latestPayment.payment_channel,
                                            )}
                                        </strong>
                                        {latestPayment.paid_at
                                            ? ` pada ${new Date(
                                                  latestPayment.paid_at,
                                              ).toLocaleString('id-ID')} WIB`
                                            : ''}
                                        .
                                    </p>
                                ) : (
                                    <p className="text-xs text-slate-600">
                                        Selesaikan pembayaran melalui Virtual
                                        Account, QRIS, E-Wallet, atau Gerai
                                        Retail agar berkas masuk ke antrean
                                        verifikasi petugas.
                                    </p>
                                )}
                            </div>

                            {isAwaitingPayment && (
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <Button
                                        asChild
                                        className="rounded-full bg-blue-600 px-5 text-xs font-semibold text-white shadow-[3px_4px_0_0_#1e3a8a] hover:bg-blue-700"
                                    >
                                        <Link
                                            href={`/pengajuan/${application.id}/pembayaran`}
                                        >
                                            <CreditCard className="h-3.5 w-3.5" />
                                            <span>
                                                {latestPayment?.status ===
                                                'pending'
                                                    ? 'Lihat Instruksi Pembayaran'
                                                    : 'Pilih Metode & Bayar'}
                                            </span>
                                        </Link>
                                    </Button>
                                    {latestPayment && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            disabled={isSyncingPayment}
                                            onClick={handleSyncPayment}
                                            className="rounded-full border-slate-300 text-xs font-semibold text-slate-700"
                                        >
                                            <RefreshCw
                                                className={`h-3.5 w-3.5 ${isSyncingPayment ? 'animate-spin' : ''}`}
                                            />
                                            <span>
                                                {isSyncingPayment
                                                    ? 'Memeriksa...'
                                                    : 'Cek Status Pembayaran'}
                                            </span>
                                        </Button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="relative overflow-hidden rounded-2xl bg-blue-600 p-6 text-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                    <div
                        aria-hidden
                        className="absolute inset-0"
                        style={{ backgroundImage: gridPattern }}
                    />
                    <div className="relative">
                        <div className="flex flex-col justify-between gap-4 border-b border-white/20 pb-6 sm:flex-row sm:items-center">
                            <div>
                                <p className="font-mono text-xs font-bold tracking-[0.2em] text-blue-200 uppercase">
                                    Nomor Registrasi Berkas
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-3">
                                    <h1 className="font-mono text-2xl font-extrabold text-white sm:text-3xl">
                                        {application.registration_number}
                                    </h1>
                                    <span className="rounded-full bg-white px-3.5 py-1 font-mono text-xs font-bold tracking-wider text-blue-700 uppercase shadow-[2px_2px_0_0_#1e3a8a]">
                                        {STATUS_LABELS[
                                            application.status as ApplicationStatus
                                        ] ?? application.status}
                                    </span>
                                </div>
                                <p className="mt-2 text-sm font-semibold text-blue-100">
                                    {application.service?.name}
                                </p>
                            </div>
                            <div className="text-xs text-blue-200 sm:text-right">
                                <span className="block font-mono text-[11px] font-bold tracking-wider text-blue-200 uppercase">
                                    Waktu Pengajuan
                                </span>
                                <span className="mt-1 block font-mono text-sm font-bold text-white">
                                    {new Date(
                                        application.created_at,
                                    ).toLocaleDateString('id-ID', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}{' '}
                                    WIB
                                </span>
                            </div>
                        </div>

                        {application.status === 'ready_for_pickup' && (
                            <div className="mt-6 rounded-2xl border-2 border-emerald-400 bg-emerald-500/20 p-5 backdrop-blur-none">
                                <div className="flex items-start gap-3">
                                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                                    <div>
                                        <h2 className="font-mono text-xs font-bold tracking-wider text-emerald-200 uppercase">
                                            Surat Selesai — Silakan Ambil di
                                            Loket Pelayanan
                                        </h2>
                                        <p className="mt-1.5 text-xs leading-relaxed text-white">
                                            {application.service
                                                ?.pickup_instructions ||
                                                'Harap membawa nomor registrasi ini dan dokumen fisik asli ke loket pelayanan Polres Tulang Bawang Barat pada jam operasional kerja.'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {application.status === 'picked_up' && (
                            <div className="mt-6 rounded-2xl border-2 border-emerald-400 bg-emerald-500/20 p-5 backdrop-blur-none">
                                <div className="flex items-start gap-3">
                                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                                    <div>
                                        <h2 className="font-mono text-xs font-bold tracking-wider text-emerald-200 uppercase">
                                            Dokumen Sudah Diterima
                                        </h2>
                                        <p className="mt-1.5 text-xs leading-relaxed text-white">
                                            {application.pickup_record
                                                ? `Dokumen fisik telah diterima oleh masyarakat pada ${new Date(
                                                      application.pickup_record
                                                          .picked_up_at,
                                                  ).toLocaleDateString(
                                                      'id-ID',
                                                      {
                                                          day: 'numeric',
                                                          month: 'long',
                                                          year: 'numeric',
                                                          hour: '2-digit',
                                                          minute: '2-digit',
                                                      },
                                                  )} WIB.`
                                                : 'Dokumen fisik telah selesai diserahkan dan diterima oleh pemohon.'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {application.ready_document_path && (
                            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/25 bg-white/10 p-4">
                                <div className="flex items-start gap-2.5">
                                    <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-100" />
                                    <div>
                                        <p className="text-xs font-bold text-white">
                                            Draft / Salinan Surat Tersedia
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-blue-100">
                                            Salinan dokumen yang diunggah
                                            petugas. Dokumen fisik asli tetap
                                            diambil di loket pelayanan.
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    asChild
                                    size="sm"
                                    className="rounded-full bg-white px-4 text-xs font-bold text-blue-700 hover:bg-blue-50"
                                >
                                    <a
                                        href={`/pengajuan/${application.id}/dokumen-siap`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <ExternalLink className="h-3.5 w-3.5" />
                                        <span>Lihat Draft / Salinan Surat</span>
                                    </a>
                                </Button>
                            </div>
                        )}

                        {canResubmit && (
                            <div className="mt-6 rounded-2xl border-2 border-amber-400 bg-amber-500/20 p-5">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                                    <div className="flex-1">
                                        <h2 className="font-mono text-xs font-bold tracking-wider text-amber-200 uppercase">
                                            Permohonan Memerlukan Perbaikan
                                            Berkas
                                        </h2>
                                        <p className="mt-1.5 text-xs leading-relaxed text-white">
                                            Petugas telah memeriksa berkas Anda
                                            dan memberikan catatan perbaikan.
                                            Silakan periksa riwayat status di
                                            bawah dan kirim ulang berkas
                                            perbaikan.
                                        </p>
                                        {!isResubmitting && (
                                            <Button
                                                onClick={() =>
                                                    setIsResubmitting(true)
                                                }
                                                size="sm"
                                                className="mt-4 rounded-full bg-white px-6 py-2 text-xs font-semibold text-amber-900 shadow-[3px_4px_0_0_#78350f] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-amber-50 hover:shadow-none"
                                            >
                                                <RotateCcw className="h-3.5 w-3.5 text-amber-700" />
                                                <span>
                                                    Buka Formulir Perbaikan
                                                </span>
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {canResubmit && isResubmitting && (
                    <ApplicationResubmitForm
                        application={application}
                        onClose={() => setIsResubmitting(false)}
                    />
                )}

                <DocumentPreviewList
                    documents={application.documents}
                    title="Berkas Terlampir"
                    description="Dokumen digital yang Anda kirimkan untuk proses permohonan ini"
                    emptyText="Tidak ada berkas digital terunggah."
                />

                <ApplicationStatusTimeline application={application} />
                <ConfirmModal
                    open={isCancelOpen}
                    onOpenChange={setIsCancelOpen}
                    title="Batalkan Pengajuan"
                    description={
                        <span>
                            Apakah Anda yakin ingin membatalkan pengajuan{' '}
                            <strong className="font-mono text-slate-900">
                                {application.registration_number}
                            </strong>
                            ? Seluruh berkas unggahan pada pengajuan ini akan
                            dihapus.
                        </span>
                    }
                    confirmLabel="Ya, Batalkan"
                    processing={isCancelling}
                    onConfirm={confirmCancel}
                />
            </div>
        </AppLayout>
    );
}
