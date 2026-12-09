import type { ReactNode } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

export type AppModalSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl';

const SIZE_CLASSES: Record<AppModalSize, string> = {
    sm: 'sm:max-w-sm',
    md: 'sm:max-w-md',
    lg: 'sm:max-w-lg',
    xl: 'sm:max-w-xl',
    '2xl': 'sm:max-w-2xl',
    '4xl': 'max-w-4xl sm:max-w-4xl',
};

type AppModalProps = {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    trigger?: ReactNode;
    eyebrow?: ReactNode;
    title: ReactNode;
    description?: ReactNode;
    footer?: ReactNode;
    size?: AppModalSize;
    flush?: boolean;
    contentClassName?: string;
    headerClassName?: string;
    footerClassName?: string;
    children?: ReactNode;
};

export default function AppModal({
    open,
    onOpenChange,
    trigger,
    eyebrow,
    title,
    description,
    footer,
    size = 'md',
    flush = false,
    contentClassName,
    headerClassName,
    footerClassName,
    children,
}: AppModalProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
            <DialogContent
                aria-describedby={description ? undefined : undefined}
                className={cn(
                    'max-h-[90dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)]',
                    flush && 'gap-0 p-0',
                    SIZE_CLASSES[size],
                    contentClassName,
                )}
            >
                <DialogHeader
                    className={cn(
                        flush &&
                            'border-b border-slate-200 px-5 py-4 pr-12 text-left',
                        headerClassName,
                    )}
                >
                    {eyebrow}
                    <DialogTitle className="text-base font-bold text-slate-900">
                        {title}
                    </DialogTitle>
                    {description && (
                        <DialogDescription className="text-xs leading-relaxed text-slate-500">
                            {description}
                        </DialogDescription>
                    )}
                </DialogHeader>

                {children}

                {footer && (
                    <DialogFooter
                        className={cn(
                            flush
                                ? 'rounded-b-2xl border-t border-slate-200 bg-slate-50 px-5 py-4'
                                : 'border-t border-slate-100 pt-4',
                            footerClassName,
                        )}
                    >
                        {footer}
                    </DialogFooter>
                )}
            </DialogContent>
        </Dialog>
    );
}
