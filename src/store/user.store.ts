import { create } from "zustand";
import { authApi } from "@/apis/auth.api";
import { secureStorage } from "@/lib/secureStorage";
import storage from "@/lib/storage";
import { StorageKeys } from "@/lib/storageKeys";

export type UserRole = "USER" | "ADMIN";

export interface User {
  id: string;
  fullName: string;
  firstName: string;
  lastName: string;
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

export interface AuthState {
  isLoading: boolean;
  isAuthenticated: boolean;
  // True once the initial session restore (from secure storage) has finished,
  // regardless of whether a valid session was found. Used to gate startup so
  // the native splash stays up until we know where to navigate.
  isHydrated: boolean;
  accessToken: string | null;
  user: User | null;
  isOnboardingCompleted: boolean;
}

interface AuthActions {
  login: (tokens: AuthTokens, user: User) => Promise<void>;
  logout: () => Promise<void>;
  updateTokens: (tokens: AuthTokens) => Promise<void>;
  refreshSession: () => Promise<boolean>;
  hydrateSession: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

const initialState: AuthState = {
  isLoading: false,
  isAuthenticated: false,
  isHydrated: false,
  accessToken: null,
  user: null,
  isOnboardingCompleted: false,
};

export const useUserStore = create<AuthState & AuthActions>()((set, get) => ({
  ...initialState,

  login: async (tokens, user) => {
    await secureStorage.setTokens(tokens);
    set({
      accessToken: tokens.accessToken,
      isAuthenticated: true,
      user,
    });
  },

  logout: async () => {
    await secureStorage.removeTokens();
    // Preserve `isHydrated` so logging out never re-triggers the startup gate.
    set({ ...initialState, isHydrated: true });
  },

  updateTokens: async (tokens) => {
    await secureStorage.setTokens(tokens);
    set({ accessToken: tokens.accessToken, isAuthenticated: true });
  },

  refreshSession: async () => {
    const storedTokens = await secureStorage.getTokens();

    if (!storedTokens?.refreshToken) {
      return false;
    }

    try {
      const result = await authApi.refresh({ refreshToken: storedTokens.refreshToken });

      const newTokens = {
        accessToken: result.token,
        refreshToken: result.refreshToken,
        accessTokenExpiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
        refreshTokenExpiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
      };

      await get().updateTokens(newTokens);
      return true;
    } catch {
      get().logout();
      return false;
    }
  },

  hydrateSession: async () => {
    // 1. Genuinely critical: Sabse pehle strict guard check karein
    if (get().isHydrated || get().isLoading) {
      return;
    }

    // 2. Set loading immediately taaki duplicate native triggers block ho sakein
    set({ isLoading: true });
    
    console.log("Hydrate Fired ✅ (Only once now)");

    try {
      // 3. Load onboarding details safely
      const onboarding = (await storage.get<boolean>(StorageKeys.ONBOARDING)) ?? false;
      set({ isOnboardingCompleted: onboarding });

      const stored = await secureStorage.getTokens();

      // No stored token: nothing to restore. Mark hydrated and let the app route
      if (!stored?.accessToken) {
        set({ isHydrated: true, isLoading: false });
        return;
      }

      set({ accessToken: stored.accessToken });

      try {
        const { user } = await authApi.me();

        set({
          user: {
            id: user.id,
            fullName: user.name,
            firstName: user.name.split(" ")[0] || user.name,
            lastName: user.name.split(" ").slice(1).join(" ") || "",
            email: "",
            phone: user.phone,
            avatar: null,
            role: user.role as UserRole,
            isEmailVerified: false,
            isPhoneVerified: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          isAuthenticated: true,
        });
      } catch {
        // Access token likely expired: try a refresh, then retry `me()` once.
        const refreshed = await get().refreshSession();

        if (refreshed) {
          try {
            const { user } = await authApi.me();
            set({
              user: {
                id: user.id,
                fullName: user.name,
                firstName: user.name.split(" ")[0] || user.name,
                lastName: user.name.split(" ").slice(1).join(" ") || "",
                email: "",
                phone: user.phone,
                avatar: null,
                role: user.role as UserRole,
                isEmailVerified: false,
                isPhoneVerified: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              },
              isAuthenticated: true,
            });
          } catch {
            set({ ...initialState });
          }
        } else {
          set({ ...initialState });
        }
      }
    } catch (globalError) {
      console.error("Hydration failed:", globalError);
      set({ ...initialState });
    } finally {
      // Always clear loading and mark hydration complete so the startup gate resolves
      set({ isLoading: false, isHydrated: true });
    }
  },

  completeOnboarding: async() => {
    storage.set(StorageKeys.ONBOARDING, true);
    set({ isOnboardingCompleted: true });
  },
}));
