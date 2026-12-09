import { AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import AppModal from './app-modal';

export type ConfirmModalVariant = 'danger' | 'warning' | 'primary';

const VARIANT_STYLES: Record<
    ConfirmModalVariant,
    {
        iconWrapper: string;
        iconColor: string;
        confirmButton: string;
    }
> = {
    danger: {
        iconWrapper: 'border-red-200 bg-red-50',
        iconColor: 'text-red-600',
        confirmButton: 'bg-red-600 text-white hover:bg-red-700',
    },
    warning: {
        iconWrapper: 'border-amber-200 bg-amber-50',
        iconColor: 'text-amber-600',
        confirmButton: 'bg-amber-600 text-white hover:bg-amber-700',
    },
    primary: {
        iconWrapper: 'border-blue-200 bg-blue-50',
        iconColor: 'text-blue-700',
        confirmButton: 'bg-blue-700 text-white hover:bg-blue-800',
    },
};

type ConfirmModalProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: ConfirmModalVariant;
    processing?: boolean;
    onConfirm: () => void;
};

export default function ConfirmModal({
    open,
    onOpenChange,
    title,
    description,
    confirmLabel = 'Ya, Lanjutkan',
    cancelLabel = 'Batal',
    variant = 'danger',
    processing = false,
    onConfirm,
}: ConfirmModalProps) {
    const styles = VARIANT_STYLES[variant];

    return (
        <AppModal
            open={open}
            onOpenChange={(nextOpen) => {
                if (!processing) {
                    onOpenChange(nextOpen);
                }
            }}
            size="md"
            title={
                <span className="flex items-center gap-3">
                    <span
                        className={cn(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
                            styles.iconWrapper,
                        )}
                    >
                        <AlertTriangle
                            className={cn('h-4 w-4', styles.iconColor)}
                        />
                    </span>
                    <span>{title}</span>
                </span>
            }
            footer={
                <>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={processing}
                        onClick={() => onOpenChange(false)}
                    >
                        {cancelLabel}
                    </Button>
                    <Button
                        type="button"
                        disabled={processing}
                        onClick={onConfirm}
                        className={styles.confirmButton}
                    >
                        {processing ? 'Memproses...' : confirmLabel}
                    </Button>
                </>
            }
        >
            <div className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                {description}
            </div>
        </AppModal>
    );
}
