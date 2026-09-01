import { isAxiosError } from "axios";
import { create } from "zustand";
import { authApi } from "@/features/auth/api/authApi";
import { secureStorage } from "@/lib/secureStorage";
import { authSession } from "@/lib/auth-session";
import { setupApiClient, setLoggingOut } from "@/apis/client";
import { queryClient } from "@/apis/query-client";
import { connectSocket, disconnectSocket } from "@/apis/socket";
import type { Socket } from "socket.io-client";

export type UserRole = "customer" | "delivery" | "restaurant" | "admin";

export interface CurrentLocation {
  lat: number;
  lng: number;
  updatedAt: string; // ISO 8601 Date String
}


export interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  phone: string;
  currentLocation?: CurrentLocation;

  // Extra parameters for delivery/riders
  isOnline?: boolean;
  kycStatus?: string;
  kycNotes?: null;
  vehicleType?: null;
  vehicleNumber?: null;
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
  setOnlineStatus: (isOnline: boolean) => void;
  completeOnboarding: () => Promise<void>;
  setLocationPermission: (granted: boolean) => void;

  // Socket Connection Actions
  getSocketConnection: () => Promise<Socket | null>;
  getScoketConnections: () => Promise<Socket | null>;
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
 * Raw shape returned by the API for a user profile.
 * Only the fields we actually consume are declared here — avoids `any`
 * without overcommitting to a full backend DTO type.
 */
interface ApiUserResponse {
  id: string;
  username: string;
  name?: string;
  phone?: string;
  role?: string;
  currentLocation?: CurrentLocation;

  isOnline?: boolean;
  kycStatus?: string;
  kycNotes?: null;
  vehicleType?: null;
  vehicleNumber?: null;
}

const VALID_ROLES: readonly UserRole[] = [
  "customer",
  "delivery",
  "restaurant",
  "admin",
];

/** Falls back to "customer" if the backend sends an unrecognized or missing role. */
function toUserRole(role: string | undefined): UserRole {
  if (role && (VALID_ROLES as readonly string[]).includes(role)) {
    return role as UserRole;
  }
  return "customer";
}

/** Normalizes the backend user shape into our internal store shape. */
const mapApiUserToStoreUser = (apiUser: ApiUserResponse): User => ({
  id: apiUser.id,
  username: apiUser.username,
  name: apiUser.name ?? "",
  phone: apiUser.phone ?? "",
  role: toUserRole(apiUser.role),
  currentLocation: apiUser.currentLocation,

  isOnline: apiUser.isOnline ?? false,
  kycStatus: apiUser.kycStatus ?? "",
  kycNotes: apiUser.kycNotes ?? null,
  vehicleType: apiUser.vehicleType ?? null,
  vehicleNumber: apiUser.vehicleNumber ?? null,
});

/** Returns true only for connectivity/timeout failures — not for server-returned error responses. */
function isNetworkFailure(error: unknown): boolean {
  return isAxiosError(error) && (!error.response || error.code === "ECONNABORTED");
}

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
    // Suppress the client's automatic refresh/logout handling while we
    // clear state ourselves, to avoid a duplicate logout cycle.
    setLoggingOut(true);
    try {
      // Clean up active Socket.IO connection on logout
      disconnectSocket();

      await secureStorage.removeTokens();
      await authSession.clear();
      queryClient.clear();
      set({ ...initialState, isHydrated: true });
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

  setOnlineStatus: (isOnline: boolean) => {
    set((state) => ({
      user: state.user ? { ...state.user, isOnline } : null,
    }));
  },

  /**
   * Restores the session on app launch from the stored token.
   *
   * A stored token is trusted immediately (`isAuthenticated: true`) so the
   * app renders the authenticated flow right away, even before — or without —
   * network access. The `/me` call below then refreshes the actual profile.
   *
   * Only a real server rejection (invalid/expired token) clears the session.
   * A network failure means we simply couldn't verify it, so we stay signed
   * in on the token we already trusted.
   */
  hydrateSession: async () => {
    if (get().isHydrated || get().isLoading) return;

    set({ isLoading: true });

    try {
      const stored = await secureStorage.getTokens();

      if (!stored?.accessToken) {
        set({ ...initialState, isHydrated: true });
        return;
      }

      // Optimistic auth: trust the stored token before verifying it.
      set({ accessToken: stored.accessToken, isAuthenticated: true });

      const { user } = await authApi.me();
      set({ user: mapApiUserToStoreUser(user), isAuthenticated: true });
    } catch (error) {
      if (!isNetworkFailure(error)) {
        // Real auth rejection — the token is actually invalid, log out.
        set({ ...initialState, isHydrated: true });
      }
      // Network failure — keep the optimistic session from above as-is.
    } finally {
      set({ isLoading: false, isHydrated: true });
    }
  },

  completeOnboarding: async () => {
    set({ isOnboardingCompleted: true });
  },

  setLocationPermission: (granted: boolean) => {
    set({ hasLocationPermission: granted });
  },

  /**
   * Initializes or returns the authenticated Socket.IO connection.
   * Automatically retrieves the active access token and connects.
   */
  getSocketConnection: async () => {
    // 1. Resolve token from state or secure storage
    const token = get().accessToken || (await secureStorage.getTokens())?.accessToken;

    if (!token) {
      console.warn("[useUserStore] Cannot connect socket: No access token found");
      return null;
    }

    // 2. Connect and return active socket instance
    return connectSocket(token);
  },

  // Alias for backward-compatibility
  getScoketConnections: async () => {
    return get().getSocketConnection();
  },
}));

/**
 * Wires the axios client's refresh/logout callbacks to this store.
 * Arrow-function wrappers avoid binding to a stale store reference at module load time.
 * Must run once, early in the app's bootstrap.
 */
setupApiClient({
  getTokens: () => secureStorage.getTokens(),
  updateTokens: (tokens) => useUserStore.getState().updateTokens(tokens),
  logout: () => useUserStore.getState().logout(),
});