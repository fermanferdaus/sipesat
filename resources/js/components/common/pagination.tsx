import { Link } from '@inertiajs/react';
import type { LaravelPaginationLink } from '@/types/models';

type Props = {
    links?: LaravelPaginationLink[];
    className?: string;
};

export function Pagination({ links, className = '' }: Props) {
    if (!links || links.length <= 3) {
        return null;
    }

    return (
        <nav
            role="navigation"
            aria-label="Navigasi Halaman"
            className={`flex flex-wrap items-center justify-center gap-1.5 pt-4 ${className}`}
        >
            {links.map((link, index) => {
                if (!link.url) {
                    return (
                        <span
                            key={index}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                            className="inline-flex h-9 min-w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-400 select-none"
                        />
                    );
                }

                return (
                    <Link
                        key={index}
                        href={link.url}
                        preserveScroll
                        preserveState
                        dangerouslySetInnerHTML={{ __html: link.label }}
                        className={`inline-flex h-9 min-w-9 items-center justify-center rounded-xl border px-3 text-xs font-semibold transition-all ${
                            link.active
                                ? 'border-blue-600 bg-blue-600 text-white shadow-[2px_2px_0_0_#1e3a8a]'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-blue-50/50 hover:text-blue-700'
                        }`}
                    />
                );
            })}
        </nav>
    );
}

export default Pagination;
