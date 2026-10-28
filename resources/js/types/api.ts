export interface ApiResponse<T = unknown> {
    success: boolean;
    message: string;
    data: T;
    errors: Record<string, string[]> | null;
}

export interface ApiErrorResponse {
    success: false;
    message: string;
    data: null;
    errors: Record<string, string[]> | null;
}

export interface PaginationMeta {
    currentPage: number;
    lastPage: number;
    perPage: number;
    total: number;
}

export interface PaginatedData<T> {
    items: T[];
    meta: PaginationMeta;
}
