import { router } from '@inertiajs/react';
import jsQR from 'jsqr';
import {
    Camera,
    CameraOff,
    Keyboard,
    QrCode,
    ScanLine,
    Search,
} from 'lucide-react';
import { FormEventHandler, useEffect, useRef, useState } from 'react';
import { AppModal } from '@/components/common';
import { Button } from '@/components/ui/button';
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
    const hasNavigatedRef = useRef(false);

    const stopCamera = () => {
        if (scanIntervalRef.current) {
            window.clearInterval(scanIntervalRef.current);
            scanIntervalRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setIsCameraActive(false);
    };

    const handleNavigate = (rawCode: string) => {
        if (hasNavigatedRef.current) return;

        let clean = rawCode.trim();
        if (!clean) return;

        if (clean.includes('/scan/')) {
            clean = clean.split('/scan/')[1].split('?')[0];
        } else if (clean.includes('/pengajuan/')) {
            clean = clean.split('/pengajuan/')[1].split('?')[0];
        }

        try {
            clean = decodeURIComponent(clean);
        } catch {
            // Keep raw value when not URI-encoded
        }

        hasNavigatedRef.current = true;
        stopCamera();
        setOpen(false);
        router.get(`/petugas/pengajuan/scan/${encodeURIComponent(clean)}`);
    };

    useEffect(() => {
        if (open) {
            hasNavigatedRef.current = false;
            const focusTimer = window.setTimeout(() => {
                inputRef.current?.focus();
            }, 100);
            return () => window.clearTimeout(focusTimer);
        }

        stopCamera();
        setCode('');
        setCameraError(null);
    }, [open]);

    useEffect(() => {
        return () => stopCamera();
    }, []);

    useEffect(() => {
        if (!isCameraActive || !videoRef.current || !streamRef.current) {
            return;
        }

        const video = videoRef.current;
        video.srcObject = streamRef.current;
        void video.play().catch(() => {
            setCameraError(
                'Video kamera tidak dapat diputar otomatis. Pastikan izin kamera aktif.',
            );
        });

        type BarcodeDetectorConstructor = new (options: {
            formats: string[];
        }) => {
            detect: (
                source: HTMLVideoElement,
            ) => Promise<Array<{ rawValue?: string }>>;
        };

        const BarcodeDetectorApi = (
            window as unknown as {
                BarcodeDetector?: BarcodeDetectorConstructor;
            }
        ).BarcodeDetector;

        const detector = BarcodeDetectorApi
            ? new BarcodeDetectorApi({
                  formats: ['qr_code', 'code_128', 'code_39', 'ean_13'],
              })
            : null;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        let isScanningFrame = false;

        scanIntervalRef.current = window.setInterval(() => {
            if (
                isScanningFrame ||
                hasNavigatedRef.current ||
                video.readyState < video.HAVE_CURRENT_DATA ||
                video.videoWidth === 0 ||
                video.videoHeight === 0
            ) {
                return;
            }

            isScanningFrame = true;

            const scanFrame = async () => {
                try {
                    if (detector) {
                        const barcodes = await detector.detect(video);
                        const detected = barcodes[0]?.rawValue;
                        if (detected) {
                            handleNavigate(detected);
                            return;
                        }
                    }

                    if (ctx) {
                        const targetWidth = Math.min(video.videoWidth, 720);
                        const scale = targetWidth / video.videoWidth;
                        const targetHeight = Math.round(
                            video.videoHeight * scale,
                        );

                        if (
                            canvas.width !== targetWidth ||
                            canvas.height !== targetHeight
                        ) {
                            canvas.width = targetWidth;
                            canvas.height = targetHeight;
                        }

                        ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
                        const imageData = ctx.getImageData(
                            0,
                            0,
                            targetWidth,
                            targetHeight,
                        );
                        const qr = jsQR(
                            imageData.data,
                            targetWidth,
                            targetHeight,
                            {
                                inversionAttempts: 'attemptBoth',
                            },
                        );

                        if (qr?.data) {
                            handleNavigate(qr.data);
                        }
                    }
                } catch {
                    // Ignore transient frame decoding errors
                } finally {
                    isScanningFrame = false;
                }
            };

            void scanFrame();
        }, 180);

        return () => {
            if (scanIntervalRef.current) {
                window.clearInterval(scanIntervalRef.current);
                scanIntervalRef.current = null;
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isCameraActive]);

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        handleNavigate(code);
    };

    const startCamera = async () => {
        setCameraError(null);

        if (!navigator.mediaDevices?.getUserMedia) {
            setCameraError(
                'Akses kamera memerlukan koneksi HTTPS atau localhost.',
            );
            return;
        }

        try {
            let stream: MediaStream;
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: { ideal: 'environment' } },
                    audio: false,
                });
            } catch {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: false,
                });
            }

            streamRef.current = stream;
            setIsCameraActive(true);
        } catch {
            setCameraError(
                'Tidak dapat mengakses kamera. Pastikan izin kamera telah diberikan atau gunakan scanner fisik/ketik nomor registrasi.',
            );
            stopCamera();
        }
    };

    return (
        <AppModal
            open={open}
            onOpenChange={setOpen}
            size="md"
            trigger={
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
            }
            title={
                <span className="flex items-center gap-2">
                    <QrCode className="h-5 w-5 text-blue-700" />
                    <span>Pindai Barcode / QR Dokumen</span>
                </span>
            }
            description="Arahkan pemindai barcode fisik (USB/Bluetooth), aktifkan kamera, atau ketik nomor registrasi untuk membuka berkas secara instan."
        >
            <div className="space-y-4 pt-2">
                {isCameraActive ? (
                    <div className="relative overflow-hidden rounded-xl border border-blue-200 bg-black">
                        <video
                            ref={videoRef}
                            className="h-56 w-full object-cover"
                            autoPlay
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
                            Cocok untuk pemindaian langsung melalui kamera HP
                            atau laptop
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
                        <Button type="submit" size="sm" disabled={!code.trim()}>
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
        </AppModal>
    );
}
