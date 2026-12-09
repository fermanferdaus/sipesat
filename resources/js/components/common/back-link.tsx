import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

type BackLinkProps = {
    href: string;
    label: string;
};

export default function BackLink({ href, label }: BackLinkProps) {
    return (
        <div className="flex items-center">
            <Link
                href={href}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-wider text-slate-500 uppercase transition-colors hover:text-blue-700"
            >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{label}</span>
            </Link>
        </div>
    );
}
