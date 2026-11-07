import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { DocumentPreviewList } from '@/components/common';
import { FlashAlert } from '@/components/feedback';
import { Badge } from '@/components/ui/badge';
import {
    ApplicantIdentityCard,
    StaffActionPanel,
    StaffStatusHistory,
    type ApplicantProfileData,
    type StaffTransitionPermissions,
} from '@/features/staff';
import AppLayout from '@/layouts/app-layout';
import {
    STATUS_COLORS,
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
                <div className="flex items-center gap-2">
                    <Link
                        href="/petugas/pengajuan"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-blue-700"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Kembali ke Antrean Pengajuan</span>
                    </Link>
                </div>

                <FlashAlert />

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs sm:p-6">
                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="font-mono text-lg font-bold text-gray-900 sm:text-xl">
                                    {application.registration_number}
                                </h1>
                                <Badge
                                    className={
                                        STATUS_COLORS[
                                            application.status as ApplicationStatus
                                        ]
                                    }
                                >
                                    {STATUS_LABELS[
                                        application.status as ApplicationStatus
                                    ] ?? application.status}
                                </Badge>
                            </div>
                            <p className="mt-1 text-sm font-medium text-gray-700">
                                {application.service?.name}
                            </p>
                        </div>
                        <div className="text-xs text-gray-500 sm:text-right">
                            <span className="block text-[11px] text-gray-400">
                                Pemohon
                            </span>
                            <span className="font-semibold text-gray-800">
                                {application.user?.name || 'Masyarakat'}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-gray-400">
                                {application.user?.email}
                            </span>
                        </div>
                    </div>

                    <div className="mt-4 grid gap-4 text-xs text-gray-600 sm:grid-cols-2">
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
                </div>

                <ApplicantIdentityCard
                    applicantProfile={applicantProfile}
                    formData={application.form_data}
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
