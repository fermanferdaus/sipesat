import { Link } from '@inertiajs/react';
import { UserRound } from 'lucide-react';
import { InputError } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { ServiceFormField, UserProfile } from '@/types/models';

type Props = {
    profile: UserProfile;
    formFields?: ServiceFormField[];
    formData: Record<string, string>;
    errors: Record<string, string>;
    onFieldChange: (key: string, value: string) => void;
};

export function ApplicantSummaryCard({
    profile,
    formFields = [],
    formData,
    errors,
    onFieldChange,
}: Props) {
    return (
        <>
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                            <UserRound className="h-5 w-5 text-blue-700" />
                            Data Pemohon
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Data umum diambil dari Profil Saya dan digunakan
                            pada setiap pengajuan.
                        </p>
                    </div>
                    <Button asChild variant="outline" size="sm">
                        <Link href="/profil">Ubah Profil</Link>
                    </Button>
                </div>
                <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                    <div>
                        <dt className="text-xs text-slate-500">Nama Lengkap</dt>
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
                        <dt className="text-xs text-slate-500">Alamat</dt>
                        <dd className="mt-1 font-medium text-slate-900">
                            {profile.address}
                        </dd>
                    </div>
                </dl>
            </section>

            {formFields.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                    <h2 className="text-base font-bold text-slate-900">
                        Data Kebutuhan Surat
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Lengkapi data spesifik permohonan dengan teliti dan
                        benar.
                    </p>

                    <div className="mt-6 space-y-5">
                        {formFields.map((field) => (
                            <div key={field.id}>
                                <Label
                                    htmlFor={field.field_key}
                                    className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                                >
                                    {field.label}
                                    {field.is_required && (
                                        <span className="text-red-600"> *</span>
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
                                        value={formData[field.field_key] ?? ''}
                                        onChange={(e) =>
                                            onFieldChange(
                                                field.field_key,
                                                e.target.value,
                                            )
                                        }
                                        placeholder={field.placeholder}
                                        required={field.is_required}
                                        className="mt-1.5 w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-1 focus:ring-blue-700 focus:outline-none"
                                        rows={3}
                                    />
                                ) : field.field_type === 'select' &&
                                  Array.isArray(field.options) &&
                                  field.options.length > 0 ? (
                                    <Select
                                        value={formData[field.field_key] ?? ''}
                                        onValueChange={(val) =>
                                            onFieldChange(field.field_key, val)
                                        }
                                        required={field.is_required}
                                    >
                                        <SelectTrigger
                                            id={field.field_key}
                                            className="mt-1.5 h-11 w-full rounded-xl border-slate-300 bg-white text-sm text-slate-900 focus-visible:border-blue-700 focus-visible:ring-blue-600 data-[size=default]:h-11"
                                        >
                                            <SelectValue
                                                placeholder={
                                                    field.placeholder ||
                                                    `Pilih ${field.label}`
                                                }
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
                                ) : field.field_type === 'checkbox' ? (
                                    <div className="mt-2.5 flex items-center gap-2.5">
                                        <Checkbox
                                            id={field.field_key}
                                            checked={
                                                formData[field.field_key] ===
                                                '1'
                                            }
                                            onCheckedChange={(checked) =>
                                                onFieldChange(
                                                    field.field_key,
                                                    checked ? '1' : '0',
                                                )
                                            }
                                        />
                                        <label
                                            htmlFor={field.field_key}
                                            className="text-xs font-medium text-slate-700"
                                        >
                                            {field.placeholder || field.label}
                                        </label>
                                    </div>
                                ) : (
                                    <Input
                                        id={field.field_key}
                                        type={field.field_type}
                                        name={field.field_key}
                                        value={formData[field.field_key] ?? ''}
                                        onChange={(e) =>
                                            onFieldChange(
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
                                        errors[`form_data.${field.field_key}`]
                                    }
                                    className="mt-1.5"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </>
    );
}
