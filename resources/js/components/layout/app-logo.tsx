import { cn } from '@/lib/utils';

export default function AppLogo({
    theme = 'light',
}: {
    theme?: 'light' | 'dark';
}) {
    return (
        <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0">
            <img
                src="/logo-polri.svg"
                alt="Logo Polri"
                className="h-8 w-8 shrink-0 object-contain drop-shadow-xs"
            />
            <div className="flex flex-col text-left group-data-[collapsible=icon]:hidden">
                <span
                    className={cn(
                        'text-sm leading-none font-extrabold tracking-tight',
                        theme === 'light' ? 'text-white' : 'text-slate-900',
                    )}
                >
                    SIPESAT
                </span>
                <span
                    className={cn(
                        'mt-0.5 text-[10px] font-medium tracking-tight',
                        theme === 'light' ? 'text-blue-200' : 'text-slate-500',
                    )}
                >
                    Polres Tulang Bawang Barat
                </span>
            </div>
        </div>
    );
}
