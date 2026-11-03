import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, FileUp } from 'lucide-react';
import { FormEventHandler, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { InputError } from '@/components/feedback/input-error';
import type { Service } from '@/types/models';

type Props = {
    service: Service;
};

export default function CreateApplication({ service }: Props) {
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
                { title: 'Pengajuan', href: '/pengajuan' },
                {
                    title: `Ajukan ${service.name}`,
                    href: `/pengajuan/buat/${service.code}`,
                },
            ]}
        >
            <Head title={`Ajukan ${service.name} - SIPESAT`} />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-2">
                    <Link
                        href="/layanan"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-blue-700"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Kembali ke Katalog Layanan</span>
                    </Link>
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                            {service.name}
                        </h1>
                        <Badge
                            variant="outline"
                            className="border-blue-200 bg-blue-50 font-mono text-xs text-blue-700"
                        >
                            {service.code.toUpperCase()}
                        </Badge>
                    </div>
                    <p className="text-xs text-gray-600 sm:text-sm">
                        {service.description}
                    </p>
                </div>

                {flash?.message && (
                    <div
                        className={`rounded-lg border p-3.5 text-xs font-medium ${
                            flash.type === 'error'
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : 'border-green-200 bg-green-50 text-green-700'
                        }`}
                    >
                        {flash.message}
                    </div>
                )}

                {/* Form Card */}
                <form onSubmit={submit} className="space-y-6">
                    {/* Section 1: Dynamic Form Fields */}
                    {service.form_fields && service.form_fields.length > 0 && (
                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                            <h2 className="text-sm font-semibold text-gray-900">
                                Data Kebutuhan Surat
                            </h2>
                            <p className="mt-0.5 text-xs text-gray-500">
                                Lengkapi data spesifik permohonan dengan teliti
                                dan benar.
                            </p>

                            <div className="mt-4 space-y-4">
                                {service.form_fields.map((field) => (
                                    <div key={field.id}>
                                        <Label
                                            htmlFor={field.field_key}
                                            className="text-xs font-semibold text-gray-700"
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
                                            <p className="mt-0.5 text-[11px] text-gray-500">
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
                                                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-xs focus:border-blue-700 focus:ring-1 focus:ring-blue-700 focus:outline-none sm:text-sm"
                                                rows={3}
                                            />
                                        ) : field.field_type === 'checkbox' ? (
                                            <div className="mt-2 flex items-center gap-2">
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
                                                    className="text-xs text-gray-700"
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
                                                className="mt-1 text-xs sm:text-sm"
                                            />
                                        )}
                                        <InputError
                                            message={
                                                errors[
                                                    `form_data.${field.field_key}`
                                                ]
                                            }
                                            className="mt-1"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Section 2: Online Uploads */}
                    {onlineUploads.length > 0 && (
                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                            <div className="flex items-center gap-2">
                                <FileUp className="h-4 w-4 text-blue-700" />
                                <h2 className="text-sm font-semibold text-gray-900">
                                    Unggah Berkas Persyaratan Online
                                </h2>
                            </div>
                            <p className="mt-0.5 text-xs text-gray-500">
                                Pindai berkas asli dengan jelas (format PDF,
                                JPG, atau PNG maksimal 5 MB).
                            </p>

                            <div className="mt-4 space-y-4">
                                {onlineUploads.map((req) => (
                                    <div
                                        key={req.id}
                                        className="rounded-lg border border-gray-100 bg-gray-50/50 p-4"
                                    >
                                        <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                                            <Label
                                                htmlFor={`doc_${req.id}`}
                                                className="text-xs font-semibold text-gray-900"
                                            >
                                                {req.label}
                                                {req.is_required && (
                                                    <span className="text-red-600">
                                                        {' '}
                                                        *
                                                    </span>
                                                )}
                                            </Label>
                                            <span className="text-[11px] text-gray-500">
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
                                            <p className="mt-1 text-[11px] text-gray-500">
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
                                            className="mt-2 bg-white text-xs"
                                        />
                                        <InputError
                                            message={
                                                errors[`documents.${req.id}`]
                                            }
                                            className="mt-1"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Section 3: Physical Documents Info */}
                    {physicalDocs.length > 0 && (
                        <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-5 shadow-xs">
                            <h2 className="text-sm font-semibold text-blue-900">
                                Dokumen Fisik Wajib Dibawa Saat Pengambilan
                            </h2>
                            <p className="mt-0.5 text-xs text-blue-700">
                                Harap siapkan dokumen fisik asli berikut untuk
                                ditunjukkan ke loket Polres saat status
                                permohonan <strong>Siap Diambil</strong>:
                            </p>
                            <ul className="mt-3 space-y-1.5 text-xs text-blue-950">
                                {physicalDocs.map((req) => (
                                    <li
                                        key={req.id}
                                        className="flex items-start gap-2"
                                    >
                                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700" />
                                        <span>
                                            <strong>{req.label}</strong>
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
                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
                        <div className="flex items-start gap-2.5">
                            <Checkbox
                                id="agree"
                                checked={agree}
                                onCheckedChange={(checked) =>
                                    setAgree(!!checked)
                                }
                                className="mt-0.5"
                            />
                            <label
                                htmlFor="agree"
                                className="text-xs leading-relaxed text-gray-700"
                            >
                                Saya menyatakan dengan sesungguhnya bahwa
                                seluruh informasi dan berkas pindaian yang saya
                                unggah adalah{' '}
                                <strong>asli, benar, dan sah</strong> menurut
                                hukum. Apabila di kemudian hari ditemukan
                                ketidaksesuaian data, saya bersedia menerima
                                konsekuensi pembatalan permohonan.
                            </label>
                        </div>
                        <InputError message={errors.agree} className="mt-2" />

                        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-4">
                            <Button
                                type="submit"
                                disabled={processing || !agree}
                                className="bg-blue-700 text-white hover:bg-blue-800"
                            >
                                {processing
                                    ? 'Mengirim Berkas...'
                                    : 'Kirim Permohonan Sekarang'}
                            </Button>
                            <Button asChild variant="outline">
                                <Link href="/layanan">Batal</Link>
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
