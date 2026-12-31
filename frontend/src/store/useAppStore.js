import { create } from 'zustand';

let toastCounter = 0;

export const useAppStore = create((set) => ({
  mobileMenuOpen: false,
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  toggleMobileMenu: () => set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen })),

  toasts: [],
  addToast: ({ title, message, type = 'info', duration = 4000 }) => {
    const id = ++toastCounter;
    set((state) => ({
      toasts: [...state.toasts, { id, title, message, type }]
    }));
    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id)
        }));
      }, duration);
    }
    return id;
  },
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id)
    }))
}));
