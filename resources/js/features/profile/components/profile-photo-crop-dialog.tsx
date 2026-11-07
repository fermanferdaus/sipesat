import { Minus, Plus, RotateCw } from 'lucide-react';
import { useRef, useState } from 'react';
import type { FormEvent, PointerEvent, RefObject } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

type Props = {
    open: boolean;
    previewUrl: string | null;
    zoom: number;
    rotation: number;
    offset: { x: number; y: number };
    isUploading: boolean;
    stageRef: RefObject<HTMLDivElement | null>;
    onZoomChange: (zoom: number) => void;
    onRotate: () => void;
    onOffsetChange: (offset: { x: number; y: number }) => void;
    onClose: () => void;
    onSubmit: (e: FormEvent) => void;
};

export function ProfilePhotoCropDialog({
    open,
    previewUrl,
    zoom,
    rotation,
    offset,
    isUploading,
    stageRef,
    onZoomChange,
    onRotate,
    onOffsetChange,
    onClose,
    onSubmit,
}: Props) {
    const [imageDimensions, setImageDimensions] = useState({
        width: 1,
        height: 1,
    });
    const dragStart = useRef<{ x: number; y: number } | null>(null);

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
        onOffsetChange({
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
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (!nextOpen) onClose();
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
                        onPointerDown={handlePreviewPointerDown}
                        onPointerMove={handlePreviewPointerMove}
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
                                        width: event.currentTarget.naturalWidth,
                                        height: event.currentTarget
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
                        Geser gambar untuk mengatur posisi wajah / avatar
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
                        onChange={(event) =>
                            onZoomChange(Number(event.target.value))
                        }
                        className="min-w-24 flex-1 accent-blue-700"
                    />
                    <Plus className="h-4 w-4 shrink-0 text-slate-600" />
                    <span className="w-12 text-center font-mono text-xs text-slate-700">
                        {Math.round(zoom * 100)}%
                    </span>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onRotate}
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
                        disabled={isUploading}
                        onClick={onClose}
                        className="h-10 rounded-full border-slate-300 px-5 text-xs"
                    >
                        Batal
                    </Button>
                    <Button
                        type="button"
                        disabled={isUploading || !previewUrl}
                        onClick={onSubmit}
                    >
                        {isUploading ? 'Menyimpan...' : 'Simpan Foto'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
