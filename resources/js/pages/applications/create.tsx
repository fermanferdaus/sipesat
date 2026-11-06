import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, FileUp, UserRound } from 'lucide-react';
import { FormEventHandler, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { InputError } from '@/components/feedback/input-error';
import type { Service, UserProfile } from '@/types/models';

type Props = {
    service: Service;
    profile: UserProfile;
};

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

export default function CreateApplication({ service, profile }: Props) {
    const { flash, errors } = usePage().props;
    const [formData, setFormData] = useState<Record<string, string>>({});
    const [files, setFiles] = useState<Record<number, File>>({});
    const [agree, setAgree] = useState(false);
    const [processing, setProcessing] = useState(false);

    const handleFieldChange = (key: string, value: string) => {
        setFormData((prev) => ({ ...prev, [key]: value }));
    };

    const handleFileChange = (reqId: number, file: File | null) => {
        if (file) {
            setFiles((prev) => ({ ...prev, [reqId]: file }));
        } else {
            setFiles((prev) => {
                const next = { ...prev };
                delete next[reqId];
                return next;
            });
        }
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        setProcessing(true);

        const data = new FormData();
        data.append('service_code', service.code);

        Object.entries(formData).forEach(([key, value]) => {
            data.append(`form_data[${key}]`, value);
        });

        Object.entries(files).forEach(([reqId, file]) => {
            data.append(`documents[${reqId}]`, file);
        });

        router.post('/pengajuan', data, {
            forceFormData: true,
            onFinish: () => setProcessing(false),
        });
    };

    const onlineUploads =
        service.requirements?.filter((req) => req.is_online_upload) ?? [];
    const physicalDocs =
        service.requirements?.filter((req) => req.is_physical_document) ?? [];

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Buat Pengajuan', href: '/pengajuan/buat' },
                {
                    title: `Ajukan ${service.name}`,
                    href: `/pengajuan/buat/${service.code}`,
                },
            ]}
        >
            <Head title={`Ajukan ${service.name} — SIPESAT`} />

            <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
                {/* Back Button */}
                <div className="flex items-center gap-2">
                    <Link
                        href="/pengajuan/buat"
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-wider text-slate-500 uppercase transition-colors hover:text-blue-700"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Kembali ke Pilih Surat</span>
                    </Link>
                </div>

                {/* Hero Blue Banner */}
                <div className="relative overflow-hidden rounded-2xl bg-blue-600 p-6 text-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                    <div
                        aria-hidden
                        className="absolute inset-0"
                        style={{ backgroundImage: gridPattern }}
                    />
                    <div className="relative">
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                                {service.name}
                            </h1>
                            <span className="rounded-lg bg-blue-700/80 px-2.5 py-1 font-mono text-xs font-bold tracking-[0.2em] text-blue-100 uppercase">
                                [{service.code.toUpperCase()}]
                            </span>
                        </div>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100">
                            {service.description}
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-blue-100">
                            {service.estimated_duration && (
                                <span className="rounded-full bg-blue-700/80 px-3 py-1 font-mono">
                                    Estimasi Pelayanan:{' '}
                                    {service.estimated_duration}
                                </span>
                            )}
                            {service.estimated_cost && (
                                <span className="rounded-full bg-blue-700/80 px-3 py-1 font-mono">
                                    Biaya: {service.estimated_cost}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {flash?.message && (
                    <div
                        className={`rounded-2xl border p-4 text-xs font-semibold ${
                            flash.type === 'error'
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : 'border-blue-200 bg-blue-50 text-blue-700'
                        }`}
                    >
                        {flash.message}
                    </div>
                )}

                {/* Form Card */}
                <form onSubmit={submit} className="space-y-6">
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                            <div>
                                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                                    <UserRound className="h-5 w-5 text-blue-700" />
                                    Data Pemohon
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Data umum diambil dari Profil Saya dan
                                    digunakan pada setiap pengajuan.
                                </p>
                            </div>
                            <Button asChild variant="outline" size="sm">
                                <Link href="/profil">Ubah Profil</Link>
                            </Button>
                        </div>
                        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                            <div>
                                <dt className="text-xs text-slate-500">
                                    Nama Lengkap
                                </dt>
                                <dd className="mt-1 font-semibold text-slate-900">
                                    {profile.full_name}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-slate-500">NIK</dt>
                                <dd className="mt-1 font-mono font-semibold text-slate-900">
                                    {profile.nik}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-slate-500">
                                    Tempat, Tanggal Lahir
                                </dt>
                                <dd className="mt-1 font-medium text-slate-900">
                                    {profile.birth_place}, {profile.birth_date}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-slate-500">
                                    Jenis Kelamin
                                </dt>
                                <dd className="mt-1 font-medium text-slate-900">
                                    {profile.gender === 'male'
                                        ? 'Laki-laki'
                                        : 'Perempuan'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-slate-500">
                                    Nomor Telepon
                                </dt>
                                <dd className="mt-1 font-medium text-slate-900">
                                    {profile.phone}
                                </dd>
                            </div>
                            <div className="sm:col-span-2">
                                <dt className="text-xs text-slate-500">
                                    Alamat
                                </dt>
                                <dd className="mt-1 font-medium text-slate-900">
                                    {profile.address}
                                </dd>
                            </div>
                        </dl>
                    </section>

                    {/* Section 1: Dynamic Form Fields */}
                    {service.form_fields && service.form_fields.length > 0 && (
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                            <h2 className="text-base font-bold text-slate-900">
                                Data Kebutuhan Surat
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Lengkapi data spesifik permohonan dengan teliti
                                dan benar.
                            </p>

                            <div className="mt-6 space-y-5">
                                {service.form_fields.map((field) => (
                                    <div key={field.id}>
                                        <Label
                                            htmlFor={field.field_key}
                                            className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                                        >
                                            {field.label}
                                            {field.is_required && (
                                                <span className="text-red-600">
                                                    {' '}
                                                    *
                                                </span>
                                            )}
                                        </Label>
                                        {field.help_text && (
                                            <p className="mt-0.5 text-[11px] text-slate-500">
                                                {field.help_text}
                                            </p>
                                        )}

                                        {field.field_type === 'textarea' ? (
                                            <textarea
                                                id={field.field_key}
                                                name={field.field_key}
                                                value={
                                                    formData[field.field_key] ??
                                                    ''
                                                }
                                                onChange={(e) =>
                                                    handleFieldChange(
                                                        field.field_key,
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder={field.placeholder}
                                                required={field.is_required}
                                                className="mt-1.5 w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-1 focus:ring-blue-700 focus:outline-none"
                                                rows={3}
                                            />
                                        ) : field.field_type === 'checkbox' ? (
                                            <div className="mt-2.5 flex items-center gap-2.5">
                                                <Checkbox
                                                    id={field.field_key}
                                                    checked={
                                                        formData[
                                                            field.field_key
                                                        ] === '1'
                                                    }
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        handleFieldChange(
                                                            field.field_key,
                                                            checked ? '1' : '0',
                                                        )
                                                    }
                                                />
                                                <label
                                                    htmlFor={field.field_key}
                                                    className="text-xs font-medium text-slate-700"
                                                >
                                                    {field.placeholder ||
                                                        field.label}
                                                </label>
                                            </div>
                                        ) : (
                                            <Input
                                                id={field.field_key}
                                                type={field.field_type}
                                                name={field.field_key}
                                                value={
                                                    formData[field.field_key] ??
                                                    ''
                                                }
                                                onChange={(e) =>
                                                    handleFieldChange(
                                                        field.field_key,
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder={field.placeholder}
                                                required={field.is_required}
                                                className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                                            />
                                        )}
                                        <InputError
                                            message={
                                                errors[
                                                    `form_data.${field.field_key}`
                                                ]
                                            }
                                            className="mt-1.5"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Section 2: Online Uploads */}
                    {onlineUploads.length > 0 && (
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                            <div className="flex items-center gap-2">
                                <FileUp className="h-5 w-5 text-blue-700" />
                                <h2 className="text-base font-bold text-slate-900">
                                    Unggah Berkas Persyaratan Online
                                </h2>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Pindai berkas asli dengan jelas (format PDF,
                                JPG, atau PNG maksimal 5 MB).
                            </p>

                            <div className="mt-6 space-y-4">
                                {onlineUploads.map((req) => (
                                    <div
                                        key={req.id}
                                        className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5"
                                    >
                                        <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                                            <Label
                                                htmlFor={`doc_${req.id}`}
                                                className="text-xs font-bold tracking-wider text-slate-900 uppercase"
                                            >
                                                {req.label}
                                                {req.is_required && (
                                                    <span className="text-red-600">
                                                        {' '}
                                                        *
                                                    </span>
                                                )}
                                            </Label>
                                            <span className="font-mono text-[11px] font-semibold text-slate-500">
                                                Maks{' '}
                                                {Math.round(
                                                    (req.max_file_size_kb ||
                                                        5120) / 1024,
                                                )}{' '}
                                                MB •{' '}
                                                {req.allowed_file_types ||
                                                    'pdf,jpg,png'}
                                            </span>
                                        </div>
                                        {req.description && (
                                            <p className="mt-1 text-xs text-slate-500">
                                                {req.description}
                                            </p>
                                        )}
                                        <Input
                                            id={`doc_${req.id}`}
                                            type="file"
                                            onChange={(e) =>
                                                handleFileChange(
                                                    req.id,
                                                    e.target.files?.[0] ?? null,
                                                )
                                            }
                                            required={req.is_required}
                                            accept={
                                                req.allowed_file_types ||
                                                '.pdf,.jpg,.jpeg,.png'
                                            }
                                            className="mt-3 h-11 rounded-xl border-slate-300 bg-white text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:font-mono file:text-xs file:font-semibold file:text-blue-700"
                                        />
                                        <InputError
                                            message={
                                                errors[`documents.${req.id}`]
                                            }
                                            className="mt-1.5"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Section 3: Physical Documents Info */}
                    {physicalDocs.length > 0 && (
                        <div className="rounded-2xl border-2 border-blue-700 bg-blue-50/50 p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                            <h2 className="text-base font-bold text-blue-900">
                                Dokumen Fisik Wajib Dibawa Saat Pengambilan
                            </h2>
                            <p className="mt-1 text-xs text-slate-700">
                                Harap siapkan dokumen fisik asli berikut untuk
                                ditunjukkan ke loket Polres saat status
                                permohonan <strong>Siap Diambil</strong>:
                            </p>
                            <ul className="mt-4 space-y-2 text-xs text-slate-800">
                                {physicalDocs.map((req) => (
                                    <li
                                        key={req.id}
                                        className="flex items-start gap-2.5"
                                    >
                                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                                        <span>
                                            <strong className="text-slate-900">
                                                {req.label}
                                            </strong>
                                            {req.description
                                                ? ` — ${req.description}`
                                                : ''}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Section 4: Declaration & Submit */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                        <div className="flex items-start gap-3">
                            <Checkbox
                                id="agree"
                                checked={agree}
                                onCheckedChange={(checked) =>
                                    setAgree(!!checked)
                                }
                                className="mt-1"
                            />
                            <label
                                htmlFor="agree"
                                className="text-xs leading-relaxed text-slate-700"
                            >
                                Saya menyatakan dengan sesungguhnya bahwa
                                seluruh informasi dan berkas pindaian yang saya
                                unggah adalah{' '}
                                <strong className="text-slate-900">
                                    asli, benar, dan sah
                                </strong>{' '}
                                menurut hukum. Apabila di kemudian hari
                                ditemukan ketidaksesuaian data, saya bersedia
                                menerima konsekuensi pembatalan permohonan.
                            </label>
                        </div>
                        <InputError message={errors.agree} className="mt-2" />

                        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
                            <Button
                                type="submit"
                                disabled={processing || !agree}
                                className="h-11 rounded-full bg-blue-600 px-8 text-sm font-semibold text-white shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                            >
                                {processing
                                    ? 'Mengirim Berkas...'
                                    : 'Kirim Permohonan Sekarang'}
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className="h-11 rounded-full border-slate-300 px-6 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                <Link href="/pengajuan/buat">Batal</Link>
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
