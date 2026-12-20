import { Head, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    Eye,
    ExternalLink,
    FileCheck2,
    FileDown,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
    AppModal,
    BackLink,
    DocumentPreviewList,
    PageHeader,
} from '@/components/common';
import { FlashAlert } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { generateApplicationReceiptPdf } from '@/features/applications';
import {
    ApplicantIdentityCard,
    generateDraftLetterPdfUrl,
    StaffActionPanel,
    StaffStatusHistory,
    type ApplicantProfileData,
    type StaffTransitionPermissions,
} from '@/features/staff';
import AppLayout from '@/layouts/app-layout';
import {
    formatPaymentMethodLabel,
    STATUS_LABELS,
    type Application,
    type ApplicationStatus,
} from '@/types/models';

type Props = {
    application: Application;
    applicantProfile?: ApplicantProfileData | null;
    canTransitions: StaffTransitionPermissions;
};

export default function StaffShowApplication({
    application,
    applicantProfile,
    canTransitions,
}: Props) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';
    const [isPrintingReceipt, setIsPrintingReceipt] = useState(false);
    const [isPreparingDraft, setIsPreparingDraft] = useState(false);
    const [draftPdfUrl, setDraftPdfUrl] = useState<string | null>(null);
    const [isDraftOpen, setIsDraftOpen] = useState(false);
    const canDownloadReceipt =
        application.status === 'ready_for_pickup' ||
        application.status === 'picked_up';

    useEffect(() => {
        return () => {
            if (draftPdfUrl) {
                URL.revokeObjectURL(draftPdfUrl);
            }
        };
    }, [draftPdfUrl]);

    const handlePreviewDraft = async () => {
        setIsPreparingDraft(true);
        try {
            if (draftPdfUrl) {
                URL.revokeObjectURL(draftPdfUrl);
            }
            const url = await generateDraftLetterPdfUrl(
                application,
                applicantProfile,
            );
            setDraftPdfUrl(url);
            setIsDraftOpen(true);
        } finally {
            setIsPreparingDraft(false);
        }
    };

    const handleDownloadReceipt = async () => {
        setIsPrintingReceipt(true);
        try {
            await generateApplicationReceiptPdf(
                application,
                application.user?.name || 'Masyarakat',
                applicantProfile,
            );
        } finally {
            setIsPrintingReceipt(false);
        }
    };

    const handedOverByName =
        typeof application.pickup_record?.handed_over_by === 'object' &&
        application.pickup_record.handed_over_by !== null
            ? application.pickup_record.handed_over_by.name
            : 'Petugas Loket';

    return (
        <AppLayout
            breadcrumbs={[
                {
                    title: isAdmin ? 'Admin' : 'Petugas',
                    href: isAdmin ? '/admin/dashboard' : '/petugas/dashboard',
                },
                { title: 'Antrean Pengajuan', href: '/petugas/pengajuan' },
                {
                    title: application.registration_number,
                    href: `/petugas/pengajuan/${application.id}`,
                },
            ]}
        >
            <Head
                title={`Pemeriksaan ${application.registration_number} - SIPESAT`}
            />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                <BackLink
                    href="/petugas/pengajuan"
                    label="Kembali ke Antrean"
                />

                <PageHeader
                    eyebrow="Sentra Pelayanan Loket • Pemeriksaan Berkas"
                    title={application.registration_number}
                    badge={
                        <span className="rounded-full bg-white px-3.5 py-1 font-mono text-xs font-bold tracking-wider text-blue-700 uppercase shadow-[2px_2px_0_0_#1e3a8a]">
                            {STATUS_LABELS[
                                application.status as ApplicationStatus
                            ] ?? application.status}
                        </span>
                    }
                    description={`${application.service?.name || '-'} • Pemohon: ${application.user?.name || 'Masyarakat'} (${application.user?.email || '-'})`}
                    actions={
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                size="sm"
                                disabled={isPreparingDraft}
                                onClick={handlePreviewDraft}
                                className="rounded-full border border-white/40 bg-blue-700/70 px-4 py-2 text-xs font-semibold text-white hover:bg-white hover:text-blue-700"
                            >
                                <Eye className="h-3.5 w-3.5" />
                                <span>
                                    {isPreparingDraft
                                        ? 'Menyiapkan Draft...'
                                        : 'Preview Draft Surat'}
                                </span>
                            </Button>
                            {canDownloadReceipt && (
                                <Button
                                    type="button"
                                    size="sm"
                                    disabled={isPrintingReceipt}
                                    onClick={handleDownloadReceipt}
                                    className="rounded-full border-0 bg-white px-5 py-2.5 text-xs font-bold text-blue-700 shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-50 hover:shadow-none"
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
                    }
                />

                <FlashAlert />

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                    <div className="mt-4 grid gap-4 text-xs text-gray-600 sm:grid-cols-3">
                        <div>
                            <span className="block text-[11px] text-gray-400">
                                Waktu Diajukan
                            </span>
                            <span className="font-medium text-gray-800">
                                {new Date(
                                    application.created_at,
                                ).toLocaleDateString('id-ID', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </span>
                        </div>
                        <div>
                            <span className="block text-[11px] text-gray-400">
                                Status Pembayaran
                            </span>
                            {application.latest_payment ? (
                                <span
                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                        application.latest_payment.status ===
                                        'paid'
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-orange-100 text-orange-700'
                                    }`}
                                >
                                    {application.latest_payment.status ===
                                    'paid'
                                        ? `Lunas • Rp ${application.latest_payment.amount.toLocaleString('id-ID')} (${formatPaymentMethodLabel(application.latest_payment.payment_method, application.latest_payment.payment_channel)})`
                                        : `Menunggu Pembayaran • Rp ${application.latest_payment.amount.toLocaleString('id-ID')}`}
                                </span>
                            ) : (
                                <span className="font-medium text-gray-800">
                                    Gratis (Tanpa Pembayaran)
                                </span>
                            )}
                        </div>
                        <div>
                            <span className="block text-[11px] text-gray-400">
                                Pembaruan Terakhir
                            </span>
                            <span className="font-medium text-gray-800">
                                {new Date(
                                    application.updated_at,
                                ).toLocaleDateString('id-ID', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </span>
                        </div>
                    </div>

                    {application.ready_document_path && (
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                            <div className="flex items-center gap-2.5 text-xs text-blue-950">
                                <FileCheck2 className="h-4 w-4 shrink-0 text-blue-700" />
                                <div>
                                    <p className="font-semibold text-blue-900">
                                        Salinan / Draft Surat Siap Diambil
                                    </p>
                                    <p className="text-[11px] text-blue-800">
                                        Dokumen hasil yang diunggah oleh petugas
                                        saat menandai siap diambil.
                                    </p>
                                </div>
                            </div>
                            <Button
                                asChild
                                variant="outline"
                                size="sm"
                                className="border-blue-300 bg-white text-xs text-blue-700 hover:bg-blue-50"
                            >
                                <a
                                    href={`/petugas/pengajuan/${application.id}/dokumen-siap`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                    <span>Lihat Salinan Surat</span>
                                </a>
                            </Button>
                        </div>
                    )}

                    {(application.pickup_record ||
                        application.status === 'picked_up') && (
                        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                            <div className="flex items-start gap-2.5">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                                <div className="text-xs text-emerald-950">
                                    <p className="font-semibold text-emerald-800">
                                        Dokumen Sudah Diterima oleh Masyarakat
                                    </p>
                                    {application.pickup_record ? (
                                        <>
                                            <p className="mt-1">
                                                Dokumen telah diterima oleh{' '}
                                                <strong>
                                                    {application.user?.name ||
                                                        'Masyarakat'}
                                                </strong>{' '}
                                                dan diserahkan oleh{' '}
                                                <strong>
                                                    {handedOverByName}
                                                </strong>{' '}
                                                pada{' '}
                                                {new Date(
                                                    application.pickup_record
                                                        .picked_up_at,
                                                ).toLocaleDateString('id-ID', {
                                                    day: 'numeric',
                                                    month: 'long',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}{' '}
                                                WIB.
                                            </p>
                                            {application.pickup_record
                                                .verification_note && (
                                                <p className="mt-1 text-emerald-900">
                                                    <strong>
                                                        Catatan Penyerahan:
                                                    </strong>{' '}
                                                    {
                                                        application
                                                            .pickup_record
                                                            .verification_note
                                                    }
                                                </p>
                                            )}
                                            {application.pickup_record
                                                .handover_proof_path && (
                                                <div className="mt-2.5">
                                                    <Button
                                                        asChild
                                                        variant="outline"
                                                        size="sm"
                                                        className="border-emerald-300 bg-white text-xs text-emerald-800 hover:bg-emerald-50"
                                                    >
                                                        <a
                                                            href={`/petugas/pengajuan/${application.id}/bukti-penyerahan`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                        >
                                                            <ExternalLink className="h-3.5 w-3.5" />
                                                            <span>
                                                                Lihat Bukti
                                                                Serah Terima
                                                                Fisik
                                                            </span>
                                                        </a>
                                                    </Button>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <p className="mt-1">
                                            Dokumen fisik telah selesai
                                            diserahkan kepada pemohon.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <ApplicantIdentityCard
                    applicantProfile={applicantProfile}
                    formData={application.form_data}
                    formFields={application.service?.form_fields}
                />

                <DocumentPreviewList
                    documents={application.documents}
                    title="Berkas Digital Unggahan"
                    description="Pemeriksaan kelayakan dan keabsahan dokumen persyaratan"
                    emptyText="Tidak ada dokumen digital terlampir."
                />

                <StaffActionPanel
                    applicationId={application.id}
                    canTransitions={canTransitions}
                />

                <StaffStatusHistory histories={application.status_histories} />
            </div>

            <AppModal
                open={isDraftOpen}
                onOpenChange={setIsDraftOpen}
                title={`Preview Draft Surat — ${application.registration_number}`}
                description="Pratinjau draft dokumen hasil berdasarkan data permohonan. Dokumen fisik resmi tetap diserahkan melalui loket pelayanan."
                contentClassName="max-w-4xl"
            >
                {draftPdfUrl && (
                    <div className="space-y-3">
                        <iframe
                            src={draftPdfUrl}
                            title="Preview Draft Surat"
                            className="h-[70vh] w-full rounded-xl border border-slate-200 bg-slate-50"
                        />
                        <div className="flex justify-end">
                            <Button
                                asChild
                                size="sm"
                                className="rounded-full bg-blue-600 px-5 text-xs font-semibold text-white hover:bg-blue-700"
                            >
                                <a
                                    href={draftPdfUrl}
                                    download={`DRAFT-${application.registration_number}.pdf`}
                                >
                                    <FileDown className="h-3.5 w-3.5" />
                                    <span>Unduh Draft (PDF)</span>
                                </a>
                            </Button>
                        </div>
                    </div>
                )}
            </AppModal>
        </AppLayout>
    );
}
