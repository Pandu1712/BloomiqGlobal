import { create } from 'zustand';

/**
 * In-memory authentication UI state hydrated from /api/v1/auth/me.
 * Never persists sensitive user or business data to localStorage.
 */
export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isHydrated: false,
  setUser: (user) =>
    set({
      user,
      isAuthenticated: Boolean(user),
      isHydrated: true
    }),
  clearAuth: () =>
    set({
      user: null,
      isAuthenticated: false,
      isHydrated: true
    })
}));
