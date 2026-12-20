import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDebouncedValue } from './use-debounced-value';

type CancelToken = {
    cancel: () => void;
};

type UseInertiaSearchOptions = {
    url: string;
    search: string;
    filters?: Record<string, string | undefined>;
    only?: string[];
    debounceMs?: number;
    preserveAllValues?: boolean;
};

function buildQueryParams(
    searchTerm: string,
    filters: Record<string, string | undefined>,
    preserveAllValues = false,
): Record<string, string> {
    const params: Record<string, string> = {};

    if (searchTerm !== '') {
        params.search = searchTerm;
    }

    for (const [key, value] of Object.entries(filters)) {
        if (value && (preserveAllValues || value !== 'all')) {
            params[key] = value;
        }
    }

    return params;
}

export function useInertiaSearch({
    url,
    search,
    filters = {},
    only,
    debounceMs = 350,
    preserveAllValues = false,
}: UseInertiaSearchOptions) {
    const trimmedSearch = search.trim();
    const debouncedSearch = useDebouncedValue(trimmedSearch, debounceMs);
    const [isSearching, setIsSearching] = useState(false);

    const cancelTokenRef = useRef<CancelToken | null>(null);
    const serializedFilters = JSON.stringify(filters);
    const serializedOnly = JSON.stringify(only ?? []);
    const lastQueryKeyRef = useRef<string>(
        JSON.stringify(
            buildQueryParams(trimmedSearch, filters, preserveAllValues),
        ),
    );

    const dispatchSearch = useCallback(
        (params: Record<string, string>) => {
            const nextKey = JSON.stringify(params);
            if (nextKey === lastQueryKeyRef.current) {
                return;
            }

            cancelTokenRef.current?.cancel();
            lastQueryKeyRef.current = nextKey;

            const parsedOnly = JSON.parse(serializedOnly) as string[];

            router.get(url, params, {
                only: parsedOnly.length > 0 ? parsedOnly : undefined,
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onCancelToken: (token: CancelToken) => {
                    cancelTokenRef.current = token;
                },
                onStart: () => setIsSearching(true),
                onFinish: () => {
                    cancelTokenRef.current = null;
                    setIsSearching(false);
                },
                onCancel: () => setIsSearching(false),
            });
        },
        [url, serializedOnly],
    );

    useEffect(() => {
        const parsedFilters = JSON.parse(serializedFilters) as Record<
            string,
            string | undefined
        >;
        dispatchSearch(
            buildQueryParams(debouncedSearch, parsedFilters, preserveAllValues),
        );
    }, [debouncedSearch, serializedFilters, dispatchSearch, preserveAllValues]);

    useEffect(() => {
        return () => {
            cancelTokenRef.current?.cancel();
        };
    }, []);

    const submitNow = useCallback(() => {
        const parsedFilters = JSON.parse(serializedFilters) as Record<
            string,
            string | undefined
        >;
        dispatchSearch(
            buildQueryParams(trimmedSearch, parsedFilters, preserveAllValues),
        );
    }, [trimmedSearch, serializedFilters, dispatchSearch, preserveAllValues]);

    const resetQuery = useCallback(() => {
        dispatchSearch({});
    }, [dispatchSearch]);

    return {
        isSearching,
        submitNow,
        resetQuery,
    };
}
