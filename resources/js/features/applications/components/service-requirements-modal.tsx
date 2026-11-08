import { Link } from '@inertiajs/react';
import { CheckCircle2, FileUp, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { Service } from '@/types/models';

type Props = {
    selectedService: Service | null;
    isProfileComplete: boolean;
    onClose: () => void;
};

export function ServiceRequirementsModal({
    selectedService,
    isProfileComplete,
    onClose,
}: Props) {
    const onlineUploads =
        selectedService?.requirements?.filter((r) => r.is_online_upload) ?? [];
    const physicalDocs =
        selectedService?.requirements?.filter((r) => r.is_physical_document) ??
        [];

    return (
        <Dialog
            open={selectedService !== null}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                {selectedService && (
                    <>
                        <DialogHeader>
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-xs font-bold tracking-wider text-blue-700 uppercase">
                                    [ {selectedService.code} ]
                                </span>
                                <span className="font-mono text-[11px] font-semibold text-slate-500 uppercase">
                                    {selectedService.unit} POLRES TUBABA
                                </span>
                            </div>
                            <DialogTitle className="text-lg font-extrabold text-slate-900 sm:text-xl">
                                Ketentuan & Syarat: {selectedService.name}
                            </DialogTitle>
                            <DialogDescription className="text-xs text-slate-500">
                                Pastikan seluruh persyaratan berkas digital dan
                                dokumen fisik telah Anda persiapkan sebelum
                                mengisi formulir.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-5 py-2 text-xs">
                            <div className="grid grid-cols-2 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                                <div>
                                    <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                        Biaya Layanan
                                    </p>
                                    <p className="mt-0.5 font-bold text-blue-700">
                                        {selectedService.estimated_cost ||
                                            'Gratis'}
                                    </p>
                                </div>
                                <div>
                                    <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                        Estimasi Proses
                                    </p>
                                    <p className="mt-0.5 font-bold text-slate-800">
                                        {selectedService.estimated_duration ||
                                            '1 Hari Kerja'}
                                    </p>
                                </div>
                            </div>
                            <div>
                                <div className="flex items-center gap-1.5 font-bold text-slate-900">
                                    <FileUp className="h-4 w-4 text-blue-700" />
                                    <span>
                                        Berkas Persyaratan Unggah Online (
                                        {onlineUploads.length} dokumen)
                                    </span>
                                </div>
                                <p className="mt-0.5 text-[11px] text-slate-500">
                                    Berkas wajib diunggah saat mengisi formulir
                                    permohonan secara digital:
                                </p>

                                {onlineUploads.length === 0 ? (
                                    <p className="mt-2 text-slate-500 italic">
                                        Tidak ada berkas unggahan online yang
                                        dipersyaratkan.
                                    </p>
                                ) : (
                                    <div className="mt-2 space-y-2">
                                        {onlineUploads.map((req) => (
                                            <div
                                                key={req.id}
                                                className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"
                                            >
                                                <div className="flex flex-wrap items-baseline justify-between gap-1">
                                                    <span className="font-bold text-slate-900">
                                                        {req.label}
                                                    </span>
                                                    <span className="font-mono text-[10px] font-semibold text-slate-500">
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
                                                    <p className="mt-1 text-[11px] text-slate-600">
                                                        {req.description}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {physicalDocs.length > 0 && (
                                <div>
                                    <div className="flex items-center gap-1.5 font-bold text-slate-900">
                                        <CheckCircle2 className="h-4 w-4 text-blue-700" />
                                        <span>
                                            Dokumen Fisik Wajib Dibawa ke Loket
                                            Polres
                                        </span>
                                    </div>
                                    <p className="mt-0.5 text-[11px] text-slate-500">
                                        Tunjukkan dokumen fisik asli ini ke
                                        petugas loket saat mengambil surat:
                                    </p>

                                    <ul className="mt-2 space-y-1.5">
                                        {physicalDocs.map((req) => (
                                            <li
                                                key={req.id}
                                                className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/50 p-2.5"
                                            >
                                                <span className="font-mono font-bold text-blue-700">
                                                    •
                                                </span>
                                                <div>
                                                    <p className="font-semibold text-slate-900">
                                                        {req.label}
                                                    </p>
                                                    {req.description && (
                                                        <p className="mt-0.5 text-[11px] text-slate-600">
                                                            {req.description}
                                                        </p>
                                                    )}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {selectedService.pickup_instructions && (
                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                                    <div className="flex items-center gap-1.5 font-bold text-slate-900">
                                        <MapPin className="h-4 w-4 text-blue-700" />
                                        <span>
                                            Lokasi & Petunjuk Pengambilan
                                        </span>
                                    </div>
                                    <p className="mt-1 leading-relaxed text-slate-700">
                                        {selectedService.pickup_instructions}
                                    </p>
                                </div>
                            )}
                        </div>

                        <DialogFooter className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:justify-between">
                            <DialogClose asChild>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="rounded-full border-slate-200 text-xs font-semibold"
                                >
                                    Tutup
                                </Button>
                            </DialogClose>

                            {isProfileComplete ? (
                                <Button
                                    asChild
                                    className="rounded-full bg-blue-600 px-6 text-xs font-bold text-white shadow-[3px_3px_0_0_#1e3a8a] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-blue-700 hover:shadow-none"
                                >
                                    <Link
                                        href={`/pengajuan/buat/${selectedService.code}`}
                                    >
                                        Lanjut Isi Formulir
                                    </Link>
                                </Button>
                            ) : (
                                <Button
                                    asChild
                                    className="rounded-full bg-amber-600 px-5 text-xs font-bold text-white shadow-[3px_3px_0_0_#92400e] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-amber-700 hover:shadow-none"
                                >
                                    <Link href="/profil">
                                        Lengkapi Profil Dulu
                                    </Link>
                                </Button>
                            )}
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
