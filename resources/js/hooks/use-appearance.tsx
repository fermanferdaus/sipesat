import { STORAGE_KEYS } from '@/constants';

export function initializeTheme(): void {
    if (typeof window === 'undefined') {
        return;
    }

    localStorage.setItem(STORAGE_KEYS.APPEARANCE, 'light');
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = 'light';
}

export function useAppearance() {
    return {
        appearance: 'light',
    } as const;
}
