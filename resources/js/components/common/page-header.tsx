import type { ReactNode } from 'react';

const gridPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M48 .5H.5V48' fill='none' stroke='%23FFFFFF' stroke-opacity='0.07'/%3E%3C/svg%3E\")";

interface PageHeaderProps {
    eyebrow?: string;
    title: string;
    description?: string;
    badge?: ReactNode;
    actions?: ReactNode;
    className?: string;
}

export default function PageHeader({
    eyebrow,
    title,
    description,
    badge,
    actions,
    className = '',
}: PageHeaderProps) {
    return (
        <div
            className={`relative overflow-hidden rounded-2xl bg-blue-600 p-6 text-white shadow-[8px_8px_0_0_rgba(29,78,216,0.12)] sm:p-8 ${className}`}
        >
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{ backgroundImage: gridPattern }}
            />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    {eyebrow && (
                        <p className="font-mono text-xs font-bold tracking-[0.2em] text-blue-200 uppercase">
                            {eyebrow}
                        </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                            {title}
                        </h1>
                        {badge}
                    </div>
                    {description && (
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100">
                            {description}
                        </p>
                    )}
                </div>
                {actions && (
                    <div className="flex shrink-0 flex-wrap items-center gap-3">
                        {actions}
                    </div>
                )}
            </div>
        </div>
    );
}
