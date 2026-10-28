import { create } from 'zustand';
import { STORAGE_KEYS } from '@/constants/storageKeys';
import type { User } from '@/types/auth';

type AuthState = {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    role: string | null;
    setAuth: (
        user: User | null,
        token: string | null,
        role?: string | null,
    ) => void;
    setUser: (user: User | null) => void;
    setRole: (role: string | null) => void;
    logout: () => void;
};

const getStoredToken = (): string | null => {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
        return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    }
    return null;
};

const initialToken = getStoredToken();

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    token: initialToken,
    isAuthenticated: !!initialToken,
    role: null,

    setAuth: (user, token, role = null) => {
        if (
            typeof window !== 'undefined' &&
            typeof localStorage !== 'undefined'
        ) {
            if (token) {
                localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
            } else {
                localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
            }
        }
        set({ user, token, isAuthenticated: !!token, role });
    },

    setUser: (user) => set({ user }),

    setRole: (role) => set({ role }),

    logout: () => {
        if (
            typeof window !== 'undefined' &&
            typeof localStorage !== 'undefined'
        ) {
            localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
        }
        set({ user: null, token: null, isAuthenticated: false, role: null });
    },
}));

export default useAuthStore;
