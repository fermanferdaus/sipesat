import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    ImagePlus,
    Minus,
    Plus,
    RotateCw,
    ShieldCheck,
    Trash2,
    User,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent, PointerEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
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
import { InputError } from '@/components/feedback/input-error';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { UserProfile } from '@/types/models';

type Props = {
    profile: UserProfile | null;
};

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

async function cropPhoto(
    file: File,
    zoom: number,
    offset: { x: number; y: number },
    rotation: number,
    previewSize: number,
): Promise<File> {
    const image = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext('2d');

    if (!context) {
        image.close();
        throw new Error('Pratinjau foto gagal diproses.');
    }

    const scale = canvas.width / previewSize;
    const drawWidth = canvas.width * zoom;
    const drawHeight = drawWidth * (image.height / image.width);

    context.fillStyle = '#020617';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.translate(
        canvas.width / 2 + offset.x * scale,
        canvas.height / 2 + offset.y * scale,
    );
    context.rotate((rotation * Math.PI) / 180);
    context.drawImage(
        image,
        -drawWidth / 2,
        -drawHeight / 2,
        drawWidth,
        drawHeight,
    );
    image.close();

    const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
            (result) =>
                result
                    ? resolve(result)
                    : reject(new Error('Foto gagal diproses.')),
            file.type,
            0.92,
        );
    });

    return new File([blob], file.name, { type: blob.type });
}

export default function ProfileEdit({ profile }: Props) {
    const { flash, auth } = usePage().props;
    const photoForm = useForm({ photo: null as File | null });
    const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const [isCropOpen, setIsCropOpen] = useState(false);
    const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
    const [imageDimensions, setImageDimensions] = useState({
        width: 1,
        height: 1,
    });
    const dragStart = useRef<{ x: number; y: number } | null>(null);
    const stageRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!selectedPhoto) {
            setPreviewUrl(null);

            return;
        }

        const url = URL.createObjectURL(selectedPhoto);
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [selectedPhoto]);

    const { data, setData, patch, processing, errors } = useForm({
        full_name: profile?.full_name ?? '',
        nik: profile?.nik ?? '',
        birth_place: profile?.birth_place ?? '',
        birth_date: profile?.birth_date ?? '',
        gender: profile?.gender ?? '',
        address: profile?.address ?? '',
        phone: profile?.phone ?? '',
    });

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        patch('/profil');
    }

    async function handlePhotoSubmit(e: FormEvent) {
        e.preventDefault();

        if (!selectedPhoto) return;

        photoForm.clearErrors('photo');

        try {
            const croppedPhoto = await cropPhoto(
                selectedPhoto,
                zoom,
                offset,
                rotation,
                stageRef.current?.getBoundingClientRect().width ?? 428,
            );

            router.post(
                '/profil/foto',
                { photo: croppedPhoto },
                {
                    forceFormData: true,
                    onError: (errors) => photoForm.setError(errors),
                    onStart: () => setIsUploadingPhoto(true),
                    onFinish: () => setIsUploadingPhoto(false),
                    onSuccess: () => {
                        photoForm.reset();
                        setSelectedPhoto(null);
                        setIsCropOpen(false);
                        setZoom(1);
                        setRotation(0);
                        setOffset({ x: 0, y: 0 });
                    },
                },
            );
        } catch {
            photoForm.setError(
                'photo',
                'Foto gagal diproses. Pilih file gambar lain.',
            );
        }
    }

    function closeCropEditor() {
        if (isUploadingPhoto) return;

        setIsCropOpen(false);
        setSelectedPhoto(null);
        setZoom(1);
        setRotation(0);
        setOffset({ x: 0, y: 0 });
        photoForm.clearErrors();
    }

    function handlePreviewPointerDown(event: PointerEvent<HTMLDivElement>) {
        event.currentTarget.setPointerCapture(event.pointerId);
        dragStart.current = {
            x: event.clientX - offset.x,
            y: event.clientY - offset.y,
        };
    }

    function handlePreviewPointerMove(event: PointerEvent<HTMLDivElement>) {
        if (!dragStart.current) return;

        const previewSize =
            stageRef.current?.getBoundingClientRect().width ?? 428;
        const displayWidth = previewSize * zoom;
        const displayHeight =
            displayWidth * (imageDimensions.height / imageDimensions.width);
        const maxX = (displayWidth - previewSize) / 2;
        const maxY = Math.abs(displayHeight - previewSize) / 2;
        setOffset({
            x: Math.max(
                -maxX,
                Math.min(maxX, event.clientX - dragStart.current.x),
            ),
            y: Math.max(
                -maxY,
                Math.min(maxY, event.clientY - dragStart.current.y),
            ),
        });
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Profil Saya', href: '/profil' },
            ]}
        >
            <Head title="Profil Saya — SIPESAT" />

            <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
                {/* Hero Blue Banner */}
                <div className="relative overflow-hidden rounded-2xl bg-blue-600 p-6 text-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                    <div
                        aria-hidden
                        className="absolute inset-0"
                        style={{ backgroundImage: gridPattern }}
                    />
                    <div className="relative">
                        <p className="font-mono text-xs font-bold tracking-[0.2em] text-blue-200 uppercase">
                            Identitas Pemohon
                        </p>
                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                            Profil Saya
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100">
                            Lengkapi NIK dan data diri kependudukan Anda untuk
                            memulai permohonan surat kepolisian resmi.
                        </p>
                    </div>
                </div>

                {flash?.message && (
                    <div
                        className={`rounded-2xl border p-4 text-xs font-semibold ${
                            flash.type === 'error'
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : flash.type === 'warning'
                                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                                  : 'border-blue-200 bg-blue-50 text-blue-700'
                        }`}
                    >
                        {flash.message}
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Form Column */}
                    <div className="lg:col-span-2">
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8"
                        >
                            <div className="border-b border-slate-100 pb-4">
                                <h2 className="text-base font-bold text-slate-900">
                                    Data Pribadi Sesuai KTP
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Pastikan nama dan NIK sesuai dengan dokumen
                                    asli
                                </p>
                            </div>

                            <div>
                                <Label
                                    htmlFor="full_name"
                                    className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                                >
                                    Nama Lengkap Sesuai KTP{' '}
                                    <span className="text-red-600">*</span>
                                </Label>
                                <Input
                                    id="full_name"
                                    value={data.full_name}
                                    onChange={(e) =>
                                        setData('full_name', e.target.value)
                                    }
                                    placeholder="Nama lengkap"
                                    className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                                />
                                <InputError
                                    message={errors.full_name}
                                    className="mt-1.5"
                                />
                            </div>

                            <div>
                                <Label
                                    htmlFor="nik"
                                    className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                                >
                                    Nomor Induk Kependudukan (NIK 16 Digit){' '}
                                    <span className="text-red-600">*</span>
                                </Label>
                                <Input
                                    id="nik"
                                    value={data.nik}
                                    onChange={(e) =>
                                        setData(
                                            'nik',
                                            e.target.value.replace(/\D/g, ''),
                                        )
                                    }
                                    maxLength={16}
                                    placeholder="Contoh: 1812010101900001"
                                    className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white font-mono text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                                />
                                <InputError
                                    message={errors.nik}
                                    className="mt-1.5"
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <Label
                                        htmlFor="birth_place"
                                        className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                                    >
                                        Tempat Lahir{' '}
                                        <span className="text-red-600">*</span>
                                    </Label>
                                    <Input
                                        id="birth_place"
                                        required
                                        value={data.birth_place}
                                        onChange={(e) =>
                                            setData(
                                                'birth_place',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Kota / Kabupaten"
                                        className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                                    />
                                    <InputError
                                        message={errors.birth_place}
                                        className="mt-1.5"
                                    />
                                </div>
                                <div>
                                    <Label
                                        htmlFor="birth_date"
                                        className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                                    >
                                        Tanggal Lahir{' '}
                                        <span className="text-red-600">*</span>
                                    </Label>
                                    <Input
                                        id="birth_date"
                                        type="date"
                                        required
                                        value={data.birth_date}
                                        onChange={(e) =>
                                            setData(
                                                'birth_date',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                                    />
                                    <InputError
                                        message={errors.birth_date}
                                        className="mt-1.5"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <Label
                                        htmlFor="gender"
                                        className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                                    >
                                        Jenis Kelamin{' '}
                                        <span className="text-red-600">*</span>
                                    </Label>
                                    <Select
                                        value={data.gender}
                                        onValueChange={(val) =>
                                            setData('gender', val)
                                        }
                                    >
                                        <SelectTrigger
                                            style={{ height: '2.75rem' }}
                                            className="mt-1.5 h-11 w-full rounded-xl border-slate-300 bg-white px-4 text-sm text-slate-900 focus-visible:border-blue-700 focus-visible:ring-blue-600 data-[size=default]:h-11 [&_svg]:size-4"
                                        >
                                            <SelectValue placeholder="Pilih Jenis Kelamin" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="male">
                                                Laki-laki
                                            </SelectItem>
                                            <SelectItem value="female">
                                                Perempuan
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <InputError
                                        message={errors.gender}
                                        className="mt-1.5"
                                    />
                                </div>

                                <div>
                                    <Label
                                        htmlFor="phone"
                                        className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                                    >
                                        Nomor Telepon / WhatsApp Aktif{' '}
                                        <span className="text-red-600">*</span>
                                    </Label>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        required
                                        value={data.phone}
                                        onChange={(e) =>
                                            setData('phone', e.target.value)
                                        }
                                        placeholder="08xxxxxxxxxx"
                                        className="mt-1.5 h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-blue-700 focus-visible:ring-blue-600"
                                    />
                                    <InputError
                                        message={errors.phone}
                                        className="mt-1.5"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label
                                    htmlFor="address"
                                    className="text-xs font-bold tracking-wider text-slate-700 uppercase"
                                >
                                    Alamat Domisili Sesuai KTP{' '}
                                    <span className="text-red-600">*</span>
                                </Label>
                                <textarea
                                    id="address"
                                    required
                                    value={data.address}
                                    onChange={(e) =>
                                        setData('address', e.target.value)
                                    }
                                    placeholder="Jalan, RT/RW, Desa/Kelurahan, Kecamatan"
                                    rows={4}
                                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:ring-1 focus:ring-blue-700 focus:outline-none"
                                />
                                <InputError
                                    message={errors.address}
                                    className="mt-1.5"
                                />
                            </div>

                            <div className="pt-2">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="h-11 rounded-full bg-blue-600 px-8 text-sm font-semibold text-white shadow-[3px_4px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                                >
                                    {processing
                                        ? 'Menyimpan...'
                                        : 'Simpan Pembaruan Profil'}
                                </Button>
                            </div>
                        </form>
                    </div>

                    {/* Sidebar / Info Column */}
                    <div className="space-y-5">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8">
                            <div className="flex flex-col items-center text-center">
                                <Label
                                    htmlFor="profile-photo"
                                    className="group relative block h-40 w-40 cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm"
                                >
                                    {auth?.user?.avatar ? (
                                        <img
                                            src={auth.user.avatar}
                                            alt="Foto profil saat ini"
                                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-blue-700">
                                            <User className="h-14 w-14" />
                                        </div>
                                    )}
                                    <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-slate-950/55 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                                        <ImagePlus className="h-6 w-6" />
                                        Ganti Foto
                                    </span>
                                </Label>
                                <h2 className="mt-4 text-lg font-bold text-slate-900">
                                    {auth?.user?.name ?? 'Pengguna'}
                                </h2>
                                <p className="mt-1 text-sm text-slate-600">
                                    {auth?.user?.email}
                                </p>
                                {auth?.user?.email_verified_at && (
                                    <span className="mt-3 inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 font-mono text-xs font-medium text-emerald-700">
                                        <ShieldCheck className="h-4 w-4" />
                                        Akun Terverifikasi
                                    </span>
                                )}
                            </div>
                            <Input
                                id="profile-photo"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(event) => {
                                    const file = event.target.files?.[0];
                                    if (!file) return;

                                    setSelectedPhoto(file);
                                    setZoom(1);
                                    setRotation(0);
                                    setOffset({ x: 0, y: 0 });
                                    setIsCropOpen(true);
                                    photoForm.clearErrors();
                                    event.target.value = '';
                                }}
                                className="sr-only"
                            />
                            <div className="mt-6 space-y-2 border-t border-slate-200 pt-5">
                                <Label
                                    htmlFor="profile-photo"
                                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                                >
                                    <ImagePlus className="h-4 w-4 text-blue-700" />
                                    Unggah Foto Profil
                                </Label>
                                {auth?.user?.profile_photo && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        disabled={isUploadingPhoto}
                                        onClick={() =>
                                            router.delete('/profil/foto')
                                        }
                                        className="h-11 w-full rounded-xl text-sm font-medium text-red-700 hover:bg-red-50 hover:text-red-800"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                        Hapus Foto Profil
                                    </Button>
                                )}
                            </div>
                            <p className="mt-3 text-center text-xs text-slate-500">
                                JPG, PNG, atau WebP. Atur crop sebelum
                                menyimpan.
                            </p>
                            <InputError
                                message={photoForm.errors.photo}
                                className="mt-3"
                            />
                            <Dialog
                                open={isCropOpen}
                                onOpenChange={(open) => {
                                    if (!open) closeCropEditor();
                                }}
                            >
                                <DialogContent className="max-h-[95dvh] gap-0 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl sm:max-w-[560px]">
                                    <DialogHeader className="border-b border-slate-200 px-5 py-4 pr-14 text-left">
                                        <DialogTitle className="text-base font-bold text-slate-900">
                                            Sesuaikan &amp; Potong Foto
                                        </DialogTitle>
                                    </DialogHeader>
                                    <div className="border-b border-slate-200 bg-blue-50/50 px-5 py-5 sm:px-8">
                                        <div
                                            ref={stageRef}
                                            className="relative mx-auto aspect-square w-full max-w-[428px] touch-none overflow-hidden rounded-xl border border-slate-200 bg-slate-950 shadow-inner"
                                            onPointerDown={
                                                handlePreviewPointerDown
                                            }
                                            onPointerMove={
                                                handlePreviewPointerMove
                                            }
                                            onPointerUp={() => {
                                                dragStart.current = null;
                                            }}
                                            onPointerCancel={() => {
                                                dragStart.current = null;
                                            }}
                                            aria-label="Geser gambar untuk mengatur posisi crop"
                                        >
                                            {previewUrl && (
                                                <img
                                                    src={previewUrl}
                                                    alt="Pratinjau crop foto profil"
                                                    draggable={false}
                                                    onLoad={(event) => {
                                                        setImageDimensions({
                                                            width: event
                                                                .currentTarget
                                                                .naturalWidth,
                                                            height: event
                                                                .currentTarget
                                                                .naturalHeight,
                                                        });
                                                    }}
                                                    className="absolute top-1/2 left-0 w-full max-w-none select-none"
                                                    style={{
                                                        transform: `translate(${offset.x}px, calc(-50% + ${offset.y}px)) scale(${zoom}) rotate(${rotation}deg)`,
                                                    }}
                                                />
                                            )}
                                            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full border-2 border-blue-400">
                                                <div className="absolute inset-y-0 left-1/3 border-l border-white/40" />
                                                <div className="absolute inset-y-0 left-2/3 border-l border-white/40" />
                                                <div className="absolute inset-x-0 top-1/3 border-t border-white/40" />
                                                <div className="absolute inset-x-0 top-2/3 border-t border-white/40" />
                                            </div>
                                        </div>
                                        <p className="mt-3 text-center font-mono text-xs text-slate-600">
                                            Geser gambar untuk mengatur posisi
                                            wajah / avatar
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-5 py-4 sm:gap-4">
                                        <Minus className="h-4 w-4 shrink-0 text-slate-600" />
                                        <input
                                            aria-label="Tingkat zoom foto"
                                            type="range"
                                            min="1"
                                            max="3"
                                            step="0.01"
                                            value={zoom}
                                            onChange={(event) => {
                                                setZoom(
                                                    Number(event.target.value),
                                                );
                                                setOffset({ x: 0, y: 0 });
                                            }}
                                            className="min-w-24 flex-1 accent-blue-700"
                                        />
                                        <Plus className="h-4 w-4 shrink-0 text-slate-600" />
                                        <span className="w-12 text-center font-mono text-xs text-slate-700">
                                            {Math.round(zoom * 100)}%
                                        </span>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => {
                                                setRotation(
                                                    (rotation + 90) % 360,
                                                );
                                                setOffset({ x: 0, y: 0 });
                                            }}
                                            className="h-10 rounded-xl border-slate-300 px-3 text-xs"
                                        >
                                            <RotateCw className="h-4 w-4" />
                                            Putar
                                        </Button>
                                    </div>
                                    <div className="flex justify-end gap-3 rounded-b-2xl bg-slate-50 px-5 py-4">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            disabled={isUploadingPhoto}
                                            onClick={closeCropEditor}
                                            className="h-10 rounded-full border-slate-300 px-5 text-xs"
                                        >
                                            Batal
                                        </Button>
                                        <Button
                                            type="button"
                                            disabled={
                                                isUploadingPhoto ||
                                                !selectedPhoto
                                            }
                                            onClick={handlePhotoSubmit}
                                            className="h-10 rounded-full bg-blue-700 px-5 text-xs text-white hover:bg-blue-800"
                                        >
                                            {isUploadingPhoto
                                                ? 'Menyimpan...'
                                                : 'Simpan Foto'}
                                        </Button>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </div>
                        <div className="rounded-2xl border-2 border-blue-700 bg-blue-50/60 p-6 shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]">
                            <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-blue-700" />
                                <h2 className="text-sm font-bold text-blue-900">
                                    Informasi Akun
                                </h2>
                            </div>
                            <div className="mt-4 space-y-3 text-xs">
                                <div>
                                    <span className="block font-medium text-slate-500">
                                        Email Terdaftar
                                    </span>
                                    <span className="font-mono font-bold text-slate-900">
                                        {auth?.user?.email}
                                    </span>
                                </div>
                                <div className="border-t border-blue-100 pt-3">
                                    <span className="block font-medium text-slate-500">
                                        Peran Sistem
                                    </span>
                                    <span className="font-mono text-xs font-bold tracking-wider text-blue-700 uppercase">
                                        {auth?.user?.role}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
