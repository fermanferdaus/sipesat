import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

export function unwrapData<T>(
    input: T[] | { data?: T[] } | null | undefined,
): T[] {
    if (!input) return [];
    if (Array.isArray(input)) return input;
    if (Array.isArray(input.data)) return input.data;
    return [];
}
