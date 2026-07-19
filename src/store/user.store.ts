import { create } from "zustand";
import { authApi } from "@/apis/auth.api";
import { secureStorage } from "@/lib/secureStorage";
// import storage from "@/lib/storage";
import { StorageKeys } from "@/lib/storageKeys";

export type UserRole = "USER" | "ADMIN";

export interface LocationCoordinates {
  address: string;
  lat: number;
  lng: number;
}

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
  currentLocation: LocationCoordinates | null;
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
  isHydrated: boolean;
  accessToken: string | null;
  user: User | null;
  isOnboardingCompleted: boolean;
  hasLocationPermission: boolean;
}

interface AuthActions {
  login: (tokens: AuthTokens, user: User) => Promise<void>;
  logout: () => Promise<void>;
  updateTokens: (tokens: AuthTokens) => Promise<void>;
  refreshSession: () => Promise<boolean>;
  hydrateSession: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  updateCurrentLocation: (location: LocationCoordinates) => void;
  setLocationPermission: (granted: boolean) => void;
}

const initialState: AuthState = {
  isLoading: false,
  isAuthenticated: false,
  isHydrated: false,
  accessToken: null,
  user: null,
  isOnboardingCompleted: false,
  hasLocationPermission: false,
};

/**
 * Normalizes backend profile schemas safely into standard internal User states.
 */
const mapApiUserToStoreUser = (apiUser: any): User => {
  let parsedLocation: LocationCoordinates | null = null;

  if (apiUser.currentLocation) {
    if (typeof apiUser.currentLocation === "string") {
      try {
        parsedLocation = JSON.parse(apiUser.currentLocation);
      } catch {
        parsedLocation = { address: apiUser.currentLocation, lat: 0, lng: 0 };
      }
    } else if (typeof apiUser.currentLocation === "object" && apiUser.currentLocation.address) {
      parsedLocation = apiUser.currentLocation;
    }
  }

  return {
    id: apiUser.id,
    fullName: apiUser.name || "",
    firstName: apiUser.name ? apiUser.name.split(" ")[0] : "",
    lastName: apiUser.name ? apiUser.name.split(" ").slice(1).join(" ") : "",
    email: apiUser.email || "",
    phone: apiUser.phone || "",
    avatar: apiUser.avatar || null,
    role: (apiUser.role as UserRole) || "USER",
    isEmailVerified: !!apiUser.isEmailVerified,
    isPhoneVerified: !!apiUser.isPhoneVerified,
    currentLocation: parsedLocation,
    createdAt: apiUser.createdAt || new Date().toISOString(),
    updatedAt: apiUser.updatedAt || new Date().toISOString(),
  };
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
    set({ ...initialState, isHydrated: true });
  },

  setLocationPermission: (granted: boolean) => {
    set({ hasLocationPermission: granted });
  },

  updateTokens: async (tokens) => {
    await secureStorage.setTokens(tokens);
    set({ accessToken: tokens.accessToken, isAuthenticated: true });
  },

  refreshSession: async () => {
    const storedTokens = await secureStorage.getTokens();
    if (!storedTokens?.refreshToken) return false;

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
      await get().logout();
      return false;
    }
  },

  hydrateSession: async () => {
    if (get().isHydrated || get().isLoading) return;

    set({ isLoading: true });
    console.log("Hydrate Fired ✅");

    try {
      // const onboarding = (await storage.get<boolean>(StorageKeys.ONBOARDING)) ?? false;
      // set({ isOnboardingCompleted: onboarding });

      const stored = await secureStorage.getTokens();
      if (!stored?.accessToken) {
        set({ isHydrated: true, isLoading: false });
        return;
      }

      set({ accessToken: stored.accessToken });

      try {
        const { user } = await authApi.me();
        set({ user: mapApiUserToStoreUser(user), isAuthenticated: true });
      } catch {
        const refreshed = await get().refreshSession();
        if (refreshed) {
          try {
            const { user } = await authApi.me();
            set({ user: mapApiUserToStoreUser(user), isAuthenticated: true });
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
      set({ isLoading: false, isHydrated: true });
    }
  },

  completeOnboarding: async () => {
    try {
      // await storage.set(StorageKeys.ONBOARDING, true);
      set({ isOnboardingCompleted: true });
    } catch (error) {
      console.error("❌ Failed to set onboarding configuration flag:", error);
    }
  },

  updateCurrentLocation: (location: LocationCoordinates) => {
    const currentUser = get().user;
    if (currentUser) {
      set({
        user: {
          ...currentUser,
          currentLocation: location,
        },
        // A successfully resolved coordinate implies foreground permission was granted.
        hasLocationPermission: true,
      });
    }
  },
}));
