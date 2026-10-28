import { create } from 'zustand';

type UIState = {
    sidebarOpen: boolean;
    activeModal: string | null;
    toggleSidebar: () => void;
    setSidebarOpen: (isOpen: boolean) => void;
    openModal: (modalId: string) => void;
    closeModal: () => void;
};

export const useUIStore = create<UIState>((set) => ({
    sidebarOpen: false,
    activeModal: null,

    toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    setSidebarOpen: (isOpen) => set({ sidebarOpen: isOpen }),
    openModal: (modalId) => set({ activeModal: modalId }),
    closeModal: () => set({ activeModal: null }),
}));

export default useUIStore;
