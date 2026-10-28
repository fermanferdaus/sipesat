import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export type ToastItem = {
    id: string;
    type: ToastType;
    title: string;
    message?: string;
    duration: number;
};

type ToastState = {
    toasts: ToastItem[];
    addToast: (options: {
        type?: ToastType;
        title: string;
        message?: string;
        duration?: number;
    }) => string;
    removeToast: (id: string) => void;
    clearToasts: () => void;
};

export const useToastStore = create<ToastState>((set) => ({
    toasts: [],

    addToast: ({ type = 'error', title, message, duration = 5000 }) => {
        const id =
            Date.now().toString() + Math.random().toString(36).substring(2, 7);
        const newToast: ToastItem = { id, type, title, message, duration };

        set((state) => ({
            toasts: [...state.toasts, newToast],
        }));

        if (duration > 0) {
            setTimeout(() => {
                set((state) => ({
                    toasts: state.toasts.filter((t) => t.id !== id),
                }));
            }, duration);
        }

        return id;
    },

    removeToast: (id) =>
        set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
        })),

    clearToasts: () => set({ toasts: [] }),
}));

export const toast = {
    error: (title: string, message?: string, duration = 5000) =>
        useToastStore
            .getState()
            .addToast({ type: 'error', title, message, duration }),
    success: (title: string, message?: string, duration = 4000) =>
        useToastStore
            .getState()
            .addToast({ type: 'success', title, message, duration }),
    info: (title: string, message?: string, duration = 4000) =>
        useToastStore
            .getState()
            .addToast({ type: 'info', title, message, duration }),
    warning: (title: string, message?: string, duration = 4500) =>
        useToastStore
            .getState()
            .addToast({ type: 'warning', title, message, duration }),
};

export default useToastStore;
