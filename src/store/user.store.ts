import { create } from "zustand";
import { authApi } from "@/apis/auth.api";
import { secureStorage } from "@/lib/secureStorage";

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
  completeOnboarding: () => void;
}

const initialState: AuthState = {
  isLoading: false,
  isAuthenticated: false,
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
    set(initialState);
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
    const stored = await secureStorage.getTokens();

    if (!stored?.accessToken) {
      return;
    }

    set({ isLoading: true, accessToken: stored.accessToken });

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
        isLoading: false,
      });
    } catch {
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
            isLoading: false,
          });
        } catch {
          set(initialState);
        }
      } else {
        set(initialState);
      }
    }
  },

  completeOnboarding: () => {
    set({ isOnboardingCompleted: true });
  },
}));
