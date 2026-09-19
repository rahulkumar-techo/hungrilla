import { isAxiosError } from "axios";
import { create } from "zustand";
import { authApi } from "@/features/auth/api/authApi";
import { secureStorage } from "@/lib/secureStorage";
import { authSession } from "@/lib/auth-session";
import storage from "@/lib/storage";
import { setupApiClient, setLoggingOut } from "@/apis/client";
import { queryClient } from "@/apis/query-client";
import { connectSocket, disconnectSocket } from "@/apis/socket";
import type { Socket } from "socket.io-client";
import { useCart } from "@/store/cart.store";
import { useFavorites } from "@/store/favorites.store";
import { useAddressStore } from "@/store/address.store";
import { useOrder } from "@/store/order.store";
import { useNotificationStore } from "@/features/notification/store/notification.store";

export type UserRole = "customer";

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
 * Only customer fields consumed by the app are declared here.
 */
interface ApiUserResponse {
  id: string;
  username: string;
  name?: string;
  phone?: string;
  role?: string;
  currentLocation?: CurrentLocation;
}

const VALID_ROLES: readonly UserRole[] = ["customer"];

/** Falls back to "customer" if the backend sends an unrecognized or missing role. */
function toUserRole(role: string | undefined): UserRole {
  if (role && (VALID_ROLES as readonly string[]).includes(role.toLowerCase())) {
    return role.toLowerCase() as UserRole;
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
});

/** Returns true only for connectivity/timeout failures — not for server-returned error responses. */
function isNetworkFailure(error: unknown): boolean {
  return isAxiosError(error) && (!error.response || error.code === "ECONNABORTED");
}

export const useUserStore = create<AuthState & AuthActions>()((set, get) => ({
  ...initialState,

  login: async (tokens, user) => {
    // Persist tokens and user profile to hardware secure storage in parallel
    await Promise.all([
      secureStorage.setTokens(tokens),
      secureStorage.setUser(user),
      authSession.setToken(tokens.accessToken),
    ]);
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

      // Reset all in-memory Zustand store states
      try {
        useCart.getState().clearCart();
        useFavorites.getState().clearFavorites();
        useOrder.getState().clearOrders();
        useAddressStore.getState().setSelectedAddress(null);
        useNotificationStore.getState().reset();
      } catch (e) {
        console.warn("[useUserStore] Failed to reset in-memory stores on logout:", e);
      }

      // Clear hardware secure tokens/user, authSession, and all AsyncStorage data from disk
      await Promise.allSettled([
        secureStorage.removeTokens(),
        secureStorage.removeUser(),
        authSession.clear(),
        storage.clearAll(),
      ]);

      // Completely clear React Query cache so no previous user query results linger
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
    void secureStorage.setUser(user);
  },

  /**
   * ── Offline-First Optimistic Session Hydration ─────────────────────────
   *
   * 1. Reads cached tokens & user profile from device disk in ~5–10ms.
   * 2. Immediately sets `isHydrated: true` and renders the UI without waiting
   *    for an internet HTTP roundtrip (reduces app bootstrap from 2s to ~60ms).
   * 3. In the background (non-blocking), verifies the session with `authApi.me()`.
   *    If token is invalid or expired, logs out cleanly.
   */
  hydrateSession: async () => {
    if (get().isHydrated || get().isLoading) return;

    set({ isLoading: true });

    try {
      // 1. FAST LOCAL HYDRATION (< 10ms from local device flash storage)
      const [storedTokens, storedUser] = await Promise.all([
        secureStorage.getTokens(),
        secureStorage.getUser<User>(),
      ]);

      // No saved session found -> immediately mark as ready (unauthenticated)
      if (!storedTokens?.accessToken) {
        set({ ...initialState, isHydrated: true, isLoading: false });
        return;
      }

      // Optimistic instant hydration: user and token restored from disk immediately!
      // This unblocks the UI and closes the splash screen in ~50ms without waiting for network.
      set({
        accessToken: storedTokens.accessToken,
        user: storedUser ?? null,
        isAuthenticated: true,
        isHydrated: true,
        isLoading: false,
      });

      // 2. BACKGROUND REVALIDATION (Non-blocking Stale-While-Revalidate)
      // Silently verify session and fetch the latest user profile in the background.
      authApi
        .me()
        .then(async ({ user }) => {
          // STRICT VALIDATION: Ensure user is still an active customer
          if (!user || user.role?.toLowerCase() !== "customer") {
            await get().logout();
            return;
          }

          const mappedUser = mapApiUserToStoreUser(user);
          set({ user: mappedUser, isAuthenticated: true });
          void secureStorage.setUser(mappedUser);
        })
        .catch(async (error) => {
          // If token is expired/revoked by backend (401/403), log out gracefully
          if (!isNetworkFailure(error)) {
            await get().logout();
          }
          // If network failure / offline, keep the optimistic local session intact
        });
    } catch (error) {
      console.warn("[useUserStore] Local session hydration failed:", error);
      set({ ...initialState, isHydrated: true, isLoading: false });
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