import { Head, usePage } from '@inertiajs/react';
import { CheckCircle2, FileDown } from 'lucide-react';
import { useState } from 'react';
import { BackLink, DocumentPreviewList, PageHeader } from '@/components/common';
import { FlashAlert } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { generateApplicationReceiptPdf } from '@/features/applications';
import {
    ApplicantIdentityCard,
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
    const canDownloadReceipt =
        application.status === 'ready_for_pickup' ||
        application.status === 'picked_up';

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
                        canDownloadReceipt ? (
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
                        ) : undefined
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

                    {application.pickup_record && (
                        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                            <div className="flex items-start gap-2.5">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                                <div className="text-xs text-emerald-950">
                                    <p className="font-semibold text-emerald-800">
                                        Berita Acara Penyerahan Surat Fisik
                                    </p>
                                    <p className="mt-1">
                                        Diserahkan oleh{' '}
                                        <strong>{handedOverByName}</strong> pada{' '}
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
                                            <strong>Catatan Verifikasi:</strong>{' '}
                                            {
                                                application.pickup_record
                                                    .verification_note
                                            }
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
        </AppLayout>
    );
}
