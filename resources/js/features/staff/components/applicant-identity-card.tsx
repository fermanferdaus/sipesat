import type { ServiceFormField } from '@/types/models';

export type ApplicantProfileData = {
    full_name: string;
    nik: string;
    birth_place?: string;
    birth_date?: string;
    gender?: string;
    address?: string;
    phone?: string;
};

type Props = {
    applicantProfile?: ApplicantProfileData | null;
    formData?: Record<string, unknown> | null;
    formFields?: ServiceFormField[];
};

export function ApplicantIdentityCard({
    applicantProfile,
    formData,
    formFields = [],
}: Props) {
    return (
        <>
            {applicantProfile && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                    <div className="border-b border-gray-100 pb-3">
                        <h2 className="text-sm font-semibold text-gray-900">
                            Identitas Kependudukan Pemohon
                        </h2>
                        <p className="text-xs text-gray-500">
                            Data profil NIK dan kontak pemohon yang telah
                            terverifikasi sistem
                        </p>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-3.5">
                            <span className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                                NIK (Nomor Induk Kependudukan)
                            </span>
                            <p className="mt-1 font-mono text-xs font-bold text-gray-900">
                                {applicantProfile.nik || '-'}
                            </p>
                        </div>
                        <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-3.5">
                            <span className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                                Nama Lengkap Sesuai KTP
                            </span>
                            <p className="mt-1 text-xs font-semibold text-gray-900">
                                {applicantProfile.full_name || '-'}
                            </p>
                        </div>
                        <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-3.5">
                            <span className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                                Nomor Telepon / WhatsApp
                            </span>
                            <p className="mt-1 font-mono text-xs font-semibold text-gray-900">
                                {applicantProfile.phone || '-'}
                            </p>
                        </div>
                        <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-3.5">
                            <span className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                                Tempat & Tanggal Lahir
                            </span>
                            <p className="mt-1 text-xs font-medium text-gray-900">
                                {[
                                    applicantProfile.birth_place,
                                    applicantProfile.birth_date,
                                ]
                                    .filter(Boolean)
                                    .join(', ') || '-'}
                            </p>
                        </div>
                        <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-3.5">
                            <span className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                                Jenis Kelamin
                            </span>
                            <p className="mt-1 text-xs font-medium text-gray-900">
                                {applicantProfile.gender === 'L' ||
                                applicantProfile.gender === 'male'
                                    ? 'Laki-laki'
                                    : applicantProfile.gender === 'P' ||
                                        applicantProfile.gender === 'female'
                                      ? 'Perempuan'
                                      : applicantProfile.gender || '-'}
                            </p>
                        </div>
                        <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-3.5 sm:col-span-2 lg:col-span-1">
                            <span className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                                Alamat Domisili
                            </span>
                            <p className="mt-1 text-xs font-medium text-gray-900">
                                {applicantProfile.address || '-'}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {formData && Object.keys(formData).length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                    <div className="border-b border-gray-100 pb-3">
                        <h2 className="text-sm font-semibold text-gray-900">
                            Isian Formulir Pemohon
                        </h2>
                        <p className="text-xs text-gray-500">
                            Data spesifik yang diisi saat pengajuan
                        </p>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {Object.entries(formData).map(([key, value]) => {
                            const fieldLabel =
                                formFields.find((f) => f.field_key === key)
                                    ?.label ?? key.replace(/_/g, ' ');

                            return (
                                <div
                                    key={key}
                                    className="rounded-lg border border-gray-100 bg-gray-50/50 p-3.5"
                                >
                                    <span className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                                        {fieldLabel}
                                    </span>
                                    <p className="mt-1 text-xs font-medium text-gray-900">
                                        {String(value)}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </>
    );
}
