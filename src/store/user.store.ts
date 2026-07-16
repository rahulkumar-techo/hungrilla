import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import storage from "@/lib/storage";
import { StorageKeys } from "@/lib/storageKeys";

// Types
export type UserRole = "USER" | "ADMIN";

// Interfaces
export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  avatar: string | null;


  role: UserRole;

  isEmailVerified: boolean;
  isPhoneVerified: boolean;

  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: number;
  refreshTokenExpiresAt: number;
}

// State interface
interface UserState {
  // State
  profile: UserProfile | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  isOnboardingCompleted: boolean;

  // Actions
  login: (tokens: AuthTokens, profile: UserProfile) => void;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  updateTokens: (tokens: AuthTokens) => void;
  completeOnboarding: () => void;
  refreshSession: () => Promise<void>;
  isTokenExpired: () => boolean;
  getAccessToken: () => string | null;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

// Initial state
const initialState = {
  profile: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  isOnboardingCompleted: false
};

// Store
export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      ...initialState,

      login: (tokens, profile) =>
        set({
          tokens,
          profile,
          isAuthenticated: true,
          error: null,
        }),

      logout: () => set(initialState),

      updateProfile: (updates) =>
        set((state) => ({
          profile: {
            id: state.profile?.id ?? '',
            firstName: state.profile?.firstName ?? '',
            lastName: state.profile?.lastName ?? '',
            fullName: state.profile?.fullName ?? '',
            email: state.profile?.email ?? '',
            phone: state.profile?.phone ?? '',
            avatar: state.profile?.avatar ?? null,
            role: state.profile?.role ?? 'USER',
            isEmailVerified: state.profile?.isEmailVerified ?? false,
            isPhoneVerified: state.profile?.isPhoneVerified ?? false,
            createdAt: state.profile?.createdAt ?? '',
            updatedAt: state.profile?.updatedAt ?? '',
            ...updates,
          },
        })),

      updateTokens: (tokens) =>
        set({
          tokens,
          isAuthenticated: true,
        }),

      completeOnboarding: () =>
        set({
          isOnboardingCompleted: true,
        }),

      refreshSession: async () => {
        // TODO: Call refresh API
        // const tokens = await authService.refresh();
        // get().updateTokens(tokens);
      },

      isTokenExpired: () => {
        const expiresAt = get().tokens?.accessTokenExpiresAt;

        if (!expiresAt) return true;

        return Date.now() >= expiresAt;
      },

      getAccessToken: () => get().tokens?.accessToken ?? null,

      setLoading: (isLoading) => set({ isLoading }),

      setError: (error) => set({ error }),

      reset: () => set(initialState),
    }),
    {
      name: StorageKeys.USER,
      storage: createJSONStorage(() => storage),
    }
  )
);
