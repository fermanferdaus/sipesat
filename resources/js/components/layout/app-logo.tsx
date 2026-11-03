import { Link, usePage } from '@inertiajs/react';

export default function AppLogo() {
    const { name } = usePage().props;

    return (
        <Link href="/" className="flex items-center gap-3">
            <img
                src="/logo-polri.svg"
                alt="Logo Polri"
                className="h-9 w-9 object-contain drop-shadow-xs"
            />
            <div className="flex flex-col text-left">
                <span className="text-sm leading-none font-extrabold tracking-tight text-slate-900">
                    {name || 'SIPESAT'}
                </span>
                <span className="text-[10px] font-medium tracking-tight text-slate-500">
                    Polres Tulang Bawang Barat
                </span>
            </div>
        </Link>
    );
}
