import { usePage } from '@inertiajs/react';

export function FlashAlert() {
    const { flash } = usePage().props;

    if (!flash?.message) {
        return null;
    }

    return (
        <div
            className={`rounded-xl border p-3.5 text-xs font-semibold ${
                flash.type === 'error'
                    ? 'border-red-200 bg-red-50 text-red-700'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
        >
            {flash.message}
        </div>
    );
}

export default FlashAlert;
