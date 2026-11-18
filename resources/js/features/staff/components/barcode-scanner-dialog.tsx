import { router } from '@inertiajs/react';
import {
    Camera,
    CameraOff,
    Keyboard,
    QrCode,
    ScanLine,
    Search,
} from 'lucide-react';
import { FormEventHandler, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

export function BarcodeScannerDialog({
    triggerClassName,
}: {
    triggerClassName?: string;
} = {}) {
    const [open, setOpen] = useState(false);
    const [code, setCode] = useState('');
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const scanIntervalRef = useRef<number | null>(null);

    useEffect(() => {
        if (open) {
            setTimeout(() => {
                inputRef.current?.focus();
            }, 100);
        } else {
            stopCamera();
            setCode('');
            setCameraError(null);
        }
    }, [open]);

    const handleNavigate = (rawCode: string) => {
        let clean = rawCode.trim();
        if (!clean) return;

        if (clean.includes('/scan/')) {
            clean = clean.split('/scan/')[1].split('?')[0];
        } else if (clean.includes('/pengajuan/')) {
            clean = clean.split('/pengajuan/')[1].split('?')[0];
        }

        stopCamera();
        setOpen(false);
        router.get(`/petugas/pengajuan/scan/${encodeURIComponent(clean)}`);
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        handleNavigate(code);
    };

    const stopCamera = () => {
        if (scanIntervalRef.current) {
            window.clearInterval(scanIntervalRef.current);
            scanIntervalRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }
        setIsCameraActive(false);
    };

    const startCamera = async () => {
        setCameraError(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' },
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }
            setIsCameraActive(true);

            if ('BarcodeDetector' in window) {
                const detector = new (window as any).BarcodeDetector({
                    formats: ['qr_code', 'code_128', 'code_39', 'ean_13'],
                });

                scanIntervalRef.current = window.setInterval(async () => {
                    if (
                        videoRef.current &&
                        videoRef.current.readyState ===
                            videoRef.current.HAVE_ENOUGH_DATA
                    ) {
                        try {
                            const barcodes = await detector.detect(
                                videoRef.current,
                            );
                            if (barcodes.length > 0) {
                                const detected = barcodes[0].rawValue;
                                if (detected) {
                                    handleNavigate(detected);
                                }
                            }
                        } catch {
                            // ignore detection frame drops
                        }
                    }
                }, 400);
            }
        } catch {
            setCameraError(
                'Tidak dapat mengakses kamera. Pastikan izin kamera telah diberikan atau gunakan scanner fisik/ketik nomor registrasi.',
            );
            stopCamera();
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className={
                        triggerClassName ??
                        'gap-1.5 border-blue-200 text-blue-700 hover:bg-blue-50'
                    }
                >
                    <ScanLine className="h-4 w-4" />
                    <span>Pindai Barcode / QR</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-base font-bold text-gray-900">
                        <QrCode className="h-5 w-5 text-blue-700" />
                        <span>Pindai Barcode / QR Dokumen</span>
                    </DialogTitle>
                    <DialogDescription className="text-xs text-gray-500">
                        Arahkan pemindai barcode fisik (USB/Bluetooth), aktifkan
                        kamera, atau ketik nomor registrasi untuk membuka berkas
                        secara instan.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 pt-2">
                    {isCameraActive ? (
                        <div className="relative overflow-hidden rounded-xl border border-blue-200 bg-black">
                            <video
                                ref={videoRef}
                                className="h-56 w-full object-cover"
                                playsInline
                                muted
                            />
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                <div className="h-36 w-48 rounded-lg border-2 border-dashed border-emerald-400 bg-emerald-500/10 shadow-lg" />
                            </div>
                            <div className="absolute right-2 bottom-2">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    onClick={stopCamera}
                                    className="h-7 gap-1 text-xs"
                                >
                                    <CameraOff className="h-3 w-3" />
                                    <span>Tutup Kamera</span>
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 bg-gray-50/50 p-4 text-center">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={startCamera}
                                className="gap-1.5 border-blue-200 text-xs text-blue-700 hover:bg-blue-50"
                            >
                                <Camera className="h-3.5 w-3.5" />
                                <span>Aktifkan Kamera Pemindai</span>
                            </Button>
                            <p className="text-[11px] text-gray-400">
                                Cocok untuk pemindaian langsung melalui kamera
                                HP atau laptop
                            </p>
                        </div>
                    )}

                    {cameraError && (
                        <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-700">
                            {cameraError}
                        </p>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-2">
                        <label
                            htmlFor="barcode_input"
                            className="flex items-center gap-1.5 text-xs font-semibold text-gray-700"
                        >
                            <Keyboard className="h-3.5 w-3.5 text-gray-500" />
                            <span>Input Scanner Fisik / Nomor Registrasi</span>
                        </label>
                        <div className="flex gap-2">
                            <Input
                                id="barcode_input"
                                ref={inputRef}
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                placeholder="Contoh: SKCK-20261108-0001"
                                className="font-mono text-xs sm:text-sm"
                            />
                            <Button
                                type="submit"
                                size="sm"
                                disabled={!code.trim()}
                            >
                                <Search className="h-3.5 w-3.5" />
                                <span>Buka</span>
                            </Button>
                        </div>
                        <p className="text-[11px] text-gray-400">
                            Scanner barcode fisik (USB/Bluetooth) akan otomatis
                            mengisi kolom dan menekan tombol Buka.
                        </p>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}
