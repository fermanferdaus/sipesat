export type ApplicationStatus =
    | 'draft'
    | 'awaiting_payment'
    | 'pending_verification'
    | 'needs_correction'
    | 'verified'
    | 'processing'
    | 'ready_for_pickup'
    | 'picked_up'
    | 'rejected';

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
    draft: 'Draft',
    awaiting_payment: 'Menunggu Pembayaran',
    pending_verification: 'Menunggu Verifikasi',
    needs_correction: 'Perlu Perbaikan',
    verified: 'Terverifikasi',
    processing: 'Sedang Diproses',
    ready_for_pickup: 'Siap Diambil',
    picked_up: 'Sudah Diambil',
    rejected: 'Ditolak',
};

export const STATUS_COLORS: Record<ApplicationStatus, string> = {
    draft: 'bg-gray-100 text-gray-700',
    awaiting_payment: 'bg-orange-100 text-orange-700',
    pending_verification: 'bg-blue-100 text-blue-700',
    needs_correction: 'bg-amber-100 text-amber-700',
    verified: 'bg-cyan-100 text-cyan-700',
    processing: 'bg-indigo-100 text-indigo-700',
    ready_for_pickup: 'bg-green-100 text-green-700',
    picked_up: 'bg-gray-100 text-gray-700',
    rejected: 'bg-red-100 text-red-700',
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
    QRIS: 'QRIS',
    VIRTUAL_ACCOUNT: 'Virtual Account',
    EWALLET: 'E-Wallet',
    OVER_THE_COUNTER: 'Gerai Retail',
};

export const PAYMENT_CHANNEL_LABELS: Record<string, string> = {
    QRIS: 'QRIS',
    BCA_VIRTUAL_ACCOUNT: 'BCA Virtual Account',
    BNI_VIRTUAL_ACCOUNT: 'BNI Virtual Account',
    BRI_VIRTUAL_ACCOUNT: 'BRI Virtual Account',
    MANDIRI_VIRTUAL_ACCOUNT: 'Mandiri Bill Payment',
    PERMATA_VIRTUAL_ACCOUNT: 'Permata Virtual Account',
    GOPAY: 'GoPay',
    SHOPEEPAY: 'ShopeePay',
    ALFAMART: 'Alfamart / Alfamidi',
    INDOMARET: 'Indomaret',
};

export function formatPaymentMethodLabel(
    method?: string | null,
    channel?: string | null,
): string {
    if (channel && PAYMENT_CHANNEL_LABELS[channel]) {
        return PAYMENT_CHANNEL_LABELS[channel];
    }
    if (method && PAYMENT_METHOD_LABELS[method]) {
        return PAYMENT_METHOD_LABELS[method];
    }
    return channel || method || 'Pembayaran Online';
}

export type Role = {
    id: number;
    code: string;
    name: string;
};

export type UserProfile = {
    id: number;
    user_id: number;
    full_name: string;
    nik?: string;
    birth_place?: string;
    birth_date?: string;
    gender?: string;
    address?: string;
    phone?: string;
    masked_nik?: string;
};

export type Service = {
    id: number;
    code: string;
    name: string;
    unit?: string;
    description: string;
    publication_status: string;
    pickup_instructions?: string;
    estimated_duration?: string;
    estimated_cost?: string;
    fee_amount: number;
    verified_at?: string;
    source_reference?: string;
    sort_order: number;
    requirements?: ServiceRequirement[];
    form_fields?: ServiceFormField[];
};

export type ServiceRequirement = {
    id: number;
    service_id: number;
    label: string;
    description?: string;
    requirement_type: string;
    is_required: boolean;
    is_online_upload: boolean;
    is_physical_document: boolean;
    allowed_file_types?: string;
    max_file_size_kb?: number;
    sort_order: number;
};

export type ServiceFormField = {
    id: number;
    service_id: number;
    field_key: string;
    label: string;
    field_type: string;
    validation_rules?: Record<string, unknown>;
    options?: string[] | Record<string, unknown>;
    placeholder?: string;
    help_text?: string;
    is_required: boolean;
    sort_order: number;
};

export type Application = {
    id: number;
    registration_number: string;
    user_id: number;
    service_id: number;
    status: ApplicationStatus;
    form_data?: Record<string, unknown>;
    ready_document_path?: string | null;
    submitted_at?: string;
    created_at: string;
    updated_at: string;
    user?: { id: number; name: string; email: string };
    service?: Service;
    documents?: ApplicationDocument[];
    status_histories?: StatusHistory[];
    pickup_record?: PickupRecord;
    latest_payment?: Payment;
};

export type Payment = {
    id: number;
    application_id: number;
    external_id: string;
    xendit_invoice_id?: string | null;
    payment_request_id?: string | null;
    invoice_url?: string | null;
    payment_code?: string | null;
    action_type?: string | null;
    amount: number;
    status: 'pending' | 'paid' | 'expired' | 'failed';
    payment_method?: string | null;
    payment_channel?: string | null;
    paid_at?: string | null;
    expires_at?: string | null;
    created_at: string;
};

export type PaymentChannel = {
    code: string;
    category: string;
    method: string;
    label: string;
    description: string;
};

export type ApplicationDocument = {
    id: number;
    application_id: number;
    requirement_id?: number;
    storage_path: string;
    original_filename: string;
    mime_type: string;
    file_size: number;
    uploaded_at: string;
    requirement?: ServiceRequirement;
};

export type StatusHistory = {
    id: number;
    application_id: number;
    from_status?: string;
    to_status: string;
    actor_user_id?: number;
    actor?: { id: number; name: string };
    public_note?: string;
    internal_note?: string;
    created_at: string;
};

export type PickupRecord = {
    id: number;
    application_id: number;
    handed_over_by: number | { id: number; name: string } | null;
    handed_over_by_user?: { id: number; name: string };
    picked_up_at: string;
    verification_note?: string;
    handover_proof_path?: string | null;
    created_at: string;
};

export type Notification = {
    id: string;
    user_id: number;
    application_id?: number;
    type: string;
    title: string;
    message: string;
    read_at?: string;
    created_at: string;
};

export type FAQ = {
    id: number;
    question: string;
    answer: string;
};

export type Contact = {
    address?: string;
    phone?: string;
    email?: string;
    hours?: string;
};

export type LaravelPaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type LaravelPaginator<T> = {
    data: T[];
    current_page: number;
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: LaravelPaginationLink[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
};
