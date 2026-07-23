import { isAxiosError } from "axios";
import { create } from "zustand";
import { authApi } from "@/features/auth/api/authApi";
import { secureStorage } from "@/lib/secureStorage";
import { authSession } from "@/lib/auth-session";
import { setupApiClient, setLoggingOut } from "@/apis/client";
import { queryClient } from "@/apis/query-client";

export type UserRole = "customer" | "delivery" | "restaurant" | "admin";

export interface CurrentLocation {
  lat: number;
  lng: number;
}

export interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  phone: string;
  currentLocation: CurrentLocation | null;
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
  hydrateSession: () => Promise<void>;
  updateTokens: (tokens: AuthTokens) => Promise<void>;
  setUser: (user: User) => void;
  completeOnboarding: () => Promise<void>;
  updateCurrentLocation: (location: CurrentLocation) => void;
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
 * Raw shape returned by the API for a user profile. Only the fields we
 * actually read are declared - avoids `any` while not overcommitting to
 * a full backend DTO type here.
 */
interface ApiUserResponse {
  id: string;
  username: string;
  name?: string;
  phone?: string;
  role?: string;
  currentLocation?: string | { lat: number; lng: number } | null;
}

const VALID_ROLES: readonly UserRole[] = [
  "customer",
  "delivery",
  "restaurant",
  "admin",
];

function toUserRole(role: string | undefined): UserRole {
  if (role && (VALID_ROLES as readonly string[]).includes(role)) {
    return role as UserRole;
  }
  return "customer";
}

function parseLocation(
  raw: ApiUserResponse["currentLocation"]
): CurrentLocation | null {
  if (!raw) return null;

  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (
        typeof parsed === "object" &&
        parsed !== null &&
        typeof (parsed as CurrentLocation).lat === "number" &&
        typeof (parsed as CurrentLocation).lng === "number"
      ) {
        return parsed as CurrentLocation;
      }
      return null;
    } catch {
      return null;
    }
  }

  if (typeof raw.lat === "number" && typeof raw.lng === "number") {
    return raw;
  }

  return null;
}

/** Normalizes the backend user shape into our internal store shape. */
const mapApiUserToStoreUser = (apiUser: ApiUserResponse): User => ({
  id: apiUser.id,
  username: apiUser.username,
  name: apiUser.name ?? "",
  phone: apiUser.phone ?? "",
  role: toUserRole(apiUser.role),
  currentLocation: parseLocation(apiUser.currentLocation ?? null),
});

export const useUserStore = create<AuthState & AuthActions>()((set, get) => ({
  ...initialState,

  login: async (tokens, user) => {
    await secureStorage.setTokens(tokens);
    await authSession.setToken(tokens.accessToken);
    set({
      accessToken: tokens.accessToken,
      isAuthenticated: true,
      user,
    });
  },

  logout: async () => {
    setLoggingOut(true);
    try {
      await secureStorage.removeTokens();
      await authSession.clear();
      queryClient.clear();
      set({
        ...initialState,
        isHydrated: true,
      });
    } finally {
      setLoggingOut(false);
    }
  },

  updateTokens: async (tokens) => {
    await secureStorage.setTokens(tokens);
    await authSession.setToken(tokens.accessToken);
    set({ accessToken: tokens.accessToken, isAuthenticated: true });
  },

  setUser: (user: User) => {
    set({ user });
  },

  hydrateSession: async () => {
    if (get().isHydrated || get().isLoading) return;

    set({ isLoading: true });

    try {
      const stored = await secureStorage.getTokens();

      if (!stored?.accessToken) {
        set({ ...initialState, isHydrated: true });
        return;
      }

      set({ accessToken: stored.accessToken });

      const { user } = await authApi.me();
      set({ user: mapApiUserToStoreUser(user), isAuthenticated: true });
    } catch (error) {
      const isNetworkFailure =
        isAxiosError(error) &&
        (!error.response || error.code === "ECONNABORTED");

      if (!isNetworkFailure) {
        set({
          ...initialState,
          isHydrated: true,
        });
      }
    } finally {
      set({ isLoading: false, isHydrated: true });
    }
  },

  completeOnboarding: async () => {
    set({ isOnboardingCompleted: true });
  },

  updateCurrentLocation: (location: CurrentLocation) => {
    const currentUser = get().user;
    if (currentUser) {
      set({
        user: { ...currentUser, currentLocation: location },
        hasLocationPermission: true,
      });
    }
  },

  setLocationPermission: (granted: boolean) => {
    set({ hasLocationPermission: granted });
  },
}));

/**
 * Bind the interceptor module to the state callbacks.
 * Arrow function wrappers prevent binding to stale closure references at load time.
 */
setupApiClient({
  getTokens: () => secureStorage.getTokens(),
  updateTokens: (tokens) => useUserStore.getState().updateTokens(tokens),
  logout: () => useUserStore.getState().logout(),
});
