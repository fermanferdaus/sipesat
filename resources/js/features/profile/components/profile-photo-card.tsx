import { router, useForm, usePage } from '@inertiajs/react';
import { ImagePlus, ShieldCheck, Trash2, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ConfirmModal } from '@/components/common';
import { InputError } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cropPhoto } from '../utils/crop-photo';
import { ProfilePhotoCropDialog } from './profile-photo-crop-dialog';

export function ProfilePhotoCard() {
    const { auth } = usePage().props;
    const photoForm = useForm({ photo: null as File | null });
    const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const [isCropOpen, setIsCropOpen] = useState(false);
    const [isDeletePhotoOpen, setIsDeletePhotoOpen] = useState(false);
    const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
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

    return (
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
                            onClick={() => setIsDeletePhotoOpen(true)}
                            className="h-11 w-full rounded-xl text-sm font-medium text-red-700 hover:bg-red-50 hover:text-red-800"
                        >
                            <Trash2 className="h-4 w-4" />
                            Hapus Foto Profil
                        </Button>
                    )}
                </div>

                <p className="mt-3 text-center text-xs text-slate-500">
                    JPG, PNG, atau WebP. Atur crop sebelum menyimpan.
                </p>
                <InputError message={photoForm.errors.photo} className="mt-3" />

                <ProfilePhotoCropDialog
                    open={isCropOpen}
                    previewUrl={previewUrl}
                    zoom={zoom}
                    rotation={rotation}
                    offset={offset}
                    isUploading={isUploadingPhoto}
                    stageRef={stageRef}
                    onZoomChange={(nextZoom) => {
                        setZoom(nextZoom);
                        setOffset({ x: 0, y: 0 });
                    }}
                    onRotate={() => {
                        setRotation((rotation + 90) % 360);
                        setOffset({ x: 0, y: 0 });
                    }}
                    onOffsetChange={setOffset}
                    onClose={closeCropEditor}
                    onSubmit={handlePhotoSubmit}
                />
                <ConfirmModal
                    open={isDeletePhotoOpen}
                    onOpenChange={setIsDeletePhotoOpen}
                    title="Hapus Foto Profil"
                    description="Apakah Anda yakin ingin menghapus foto profil saat ini?"
                    confirmLabel="Ya, Hapus Foto"
                    processing={isUploadingPhoto}
                    onConfirm={() => {
                        router.delete('/profil/foto', {
                            onStart: () => setIsUploadingPhoto(true),
                            onFinish: () => setIsUploadingPhoto(false),
                            onSuccess: () => setIsDeletePhotoOpen(false),
                        });
                    }}
                />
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
    );
}
