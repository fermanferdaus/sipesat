import { useForm } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';
import { InputError } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { Application } from '@/types/models';

type Props = {
    application: Application;
    onClose: () => void;
};

export function ApplicationResubmitForm({ application, onClose }: Props) {
    const [files, setFiles] = useState<Record<number, File>>({});

    const initialFormData: Record<string, string> = {};
    if (application.form_data) {
        Object.entries(application.form_data).forEach(([k, v]) => {
            initialFormData[k] =
                typeof v === 'string' ||
                typeof v === 'number' ||
                typeof v === 'boolean'
                    ? String(v)
                    : '';
        });
    }

    const { data, setData, post, processing, errors } =
        useForm<Record<string, string>>(initialFormData);

    const handleFileChange = (reqId: number, file: File | null) => {
        if (file) {
            setFiles((prev) => ({ ...prev, [reqId]: file }));
        } else {
            setFiles((prev) => {
                const updated = { ...prev };
                delete updated[reqId];
                return updated;
            });
        }
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
            formData.append(`form_data[${key}]`, value);
        });
        Object.entries(files).forEach(([reqId, file]) => {
            formData.append(`documents[${reqId}]`, file);
        });

        post(`/pengajuan/${application.id}/kirim-ulang`, {
            forceFormData: true,
            onSuccess: () => onClose(),
        });
    };

    return (
        <div className="rounded-2xl border-2 border-blue-700 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                    <h2 className="text-base font-bold text-slate-900">
                        Formulir Kirim Ulang Perbaikan Berkas
                    </h2>
                    <p className="text-xs text-slate-500">
                        Perbarui isian atau unggah ulang berkas yang diminta
                        petugas
                    </p>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={onClose}
                    className="rounded-full border-slate-300 text-xs font-semibold text-slate-600"
                >
                    Tutup
                </Button>
            </div>

            <form onSubmit={submit} className="mt-6 space-y-5">
                {application.service?.form_fields &&
                    application.service.form_fields.map((field) => (
                        <div key={field.id}>
                            <Label
                                htmlFor={field.field_key}
                                className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                            >
                                {field.label}
                            </Label>
                            {field.field_type === 'textarea' ? (
                                <textarea
                                    id={field.field_key}
                                    value={data[field.field_key] ?? ''}
                                    onChange={(e) =>
                                        setData(field.field_key, e.target.value)
                                    }
                                    placeholder={
                                        field.placeholder ||
                                        'Perbarui jika diminta catatan petugas...'
                                    }
                                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-1 focus:ring-blue-700 focus:outline-none"
                                    rows={3}
                                />
                            ) : field.field_type === 'select' &&
                              Array.isArray(field.options) &&
                              field.options.length > 0 ? (
                                <Select
                                    value={data[field.field_key] ?? ''}
                                    onValueChange={(val) =>
                                        setData(field.field_key, val)
                                    }
                                >
                                    <SelectTrigger
                                        id={field.field_key}
                                        className="mt-1.5 h-11 w-full rounded-xl border-slate-300 bg-white text-sm text-slate-900 focus-visible:border-blue-700 focus-visible:ring-blue-600 data-[size=default]:h-11"
                                    >
                                        <SelectValue
                                            placeholder={`Pilih ${field.label}`}
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {field.options.map((opt) => (
                                            <SelectItem
                                                key={String(opt)}
                                                value={String(opt)}
                                            >
                                                {String(opt)}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            ) : (
                                <Input
                                    id={field.field_key}
                                    type={field.field_type}
                                    value={data[field.field_key] ?? ''}
                                    onChange={(e) =>
                                        setData(field.field_key, e.target.value)
                                    }
                                    placeholder={
                                        field.placeholder ||
                                        'Perbarui jika diminta catatan petugas...'
                                    }
                                    className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                                />
                            )}
                            <InputError
                                message={errors[`form_data.${field.field_key}`]}
                                className="mt-1.5"
                            />
                        </div>
                    ))}

                {application.service?.requirements &&
                    application.service.requirements
                        .filter((req) => req.is_online_upload)
                        .map((req) => (
                            <div
                                key={req.id}
                                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5"
                            >
                                <Label
                                    htmlFor={`doc_${req.id}`}
                                    className="text-xs font-bold tracking-wider text-slate-900 uppercase"
                                >
                                    Unggah Ulang: {req.label}
                                </Label>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Pilih file baru jika dokumen ini yang
                                    diminta untuk direvisi
                                </p>
                                <Input
                                    id={`doc_${req.id}`}
                                    type="file"
                                    onChange={(e) =>
                                        handleFileChange(
                                            req.id,
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                    accept={
                                        req.allowed_file_types ||
                                        '.pdf,.jpg,.jpeg,.png'
                                    }
                                    className="mt-3 h-11 rounded-xl border-slate-300 bg-white text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:font-mono file:text-xs file:font-semibold file:text-blue-700"
                                />
                            </div>
                        ))}

                <div className="flex flex-wrap gap-3 pt-3">
                    <Button
                        type="submit"
                        disabled={processing}
                        className="h-11 rounded-full bg-blue-600 px-8 text-sm font-semibold text-white shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                    >
                        {processing
                            ? 'Mengirim Perbaikan...'
                            : 'Kirim Perbaikan'}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        className="h-11 rounded-full border-slate-300 px-6 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Batal
                    </Button>
                </div>
            </form>
        </div>
    );
}
