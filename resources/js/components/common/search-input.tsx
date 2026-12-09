import { Loader2, Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type SearchInputProps = {
    value: string;
    onChange: (value: string) => void;
    onEnter?: () => void;
    placeholder?: string;
    isLoading?: boolean;
    className?: string;
    inputClassName?: string;
    iconClassName?: string;
};

export default function SearchInput({
    value,
    onChange,
    onEnter,
    placeholder = 'Cari...',
    isLoading = false,
    className,
    inputClassName,
    iconClassName,
}: SearchInputProps) {
    return (
        <div className={cn('relative', className)}>
            <Search
                className={cn(
                    'pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400',
                    iconClassName,
                )}
            />
            <Input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && onEnter) {
                        e.preventDefault();
                        onEnter();
                    }
                }}
                placeholder={placeholder}
                className={cn('pr-9 pl-10 text-xs sm:text-sm', inputClassName)}
            />
            {isLoading ? (
                <Loader2 className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 animate-spin text-blue-600" />
            ) : (
                value !== '' && (
                    <button
                        type="button"
                        onClick={() => onChange('')}
                        aria-label="Hapus pencarian"
                        className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X className="h-3.5 w-3.5" />
                    </button>
                )
            )}
        </div>
    );
}
