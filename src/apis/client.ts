import {
  type AxiosInstance,
  type AxiosError,
  type InternalAxiosRequestConfig,
  isAxiosError,
  create,
} from "axios";
import { authSession } from "@/lib/auth-session";
import { secureStorage } from "@/lib/secureStorage";
import type { AuthTokens } from "@/features/auth/api/authApi";

const RAW_API_BASE = process.env.EXPO_PUBLIC_API_URL || "https://hungrilla.com";
const API_BASE = RAW_API_BASE.replace(/\/api\/?$/, "").replace(/\/$/, "");
const REFRESH_URL = "/auth/refresh";

/** Timestamp (ms) of the last refresh attempt. Module-level so it persists across interceptor invocations. */
let lastRefreshAttempt = 0;
const REFRESH_COOLDOWN_MS = 5000;

// ---- Types --------------------------------------------------------------

/** Expected JSON response payload shape from your backend /auth/refresh endpoint */
interface RefreshResponseBody {
  token: string;
  refreshToken: string;
}

/** Structure used to hold requests sidelined during an active token refresh cycle */
interface QueuedRequest {
  resolve: (value: string) => void; // Pass the fresh token directly down the promise chain
  reject: (reason?: any) => void;
}

// ---- Module-level refresh state ----------------------------------------

/** Guard flag preventing parallel interceptors from spamming the refresh endpoint */
let isRefreshing = false;
/** Active execution flag to prevent async operations from conflicting during logout cleanup */
let isLoggingOut = false;
/** List holding references to resolve or reject requests stalled by an on-going refresh */
let pendingRequests: QueuedRequest[] = [];

/** Callback reference linked to Zustand store to persist tokens across storage layers */
let updateTokensCb: ((tokens: AuthTokens) => Promise<void>) | null = null;
/** Callback reference linked to Zustand store to purge local caches on invalid credentials */
let logoutCb: (() => Promise<void>) | null = null;

/**
 * Public setter function used to immediately signal the interceptor to stand down
 * during manual user logouts. Prevent race condition 401s from forcing circular logouts.
 */
export function setLoggingOut(value: boolean): void {
  isLoggingOut = value;
}

/**
 * Injects dependency actions from your active Zustand state engine into this stateless axios file.
 * Must be executed early during the app layout bootstrap lifecycle.
 */
export function setupApiClient(deps: {
  getTokens: () => Promise<{ accessToken: string; refreshToken: string } | null>;
  updateTokens: (tokens: AuthTokens) => Promise<void>;
  logout: () => Promise<void>;
}) {
  updateTokensCb = deps.updateTokens;
  logoutCb = deps.logout;
}

// ---- Helpers ------------------------------------------------------------

/** Detects if the current failing network config is the refresh routing mechanism itself */
function isRefreshCall(config: InternalAxiosRequestConfig): boolean {
  return Boolean(config.url && config.url.includes(REFRESH_URL));
}

/** Detects public auth paths where token refreshes make no sense (login/signup failures) */
function isLoginCall(config: InternalAxiosRequestConfig): boolean {
  return Boolean(
    config.url &&
    (config.url.includes("/auth/login") || config.url.includes("/auth/signup"))
  );
}

/**
 * Unlocks all queued parallel network requests sidelined during a token rotation cycle.
 * Passes the brand new access token straight down into the execution context.
 */
function flushQueue(error: unknown | null, token: string | null = null): void {
  const queued = pendingRequests;
  pendingRequests = []; // Immediately drain the list to accept subsequent cycles safely
  queued.forEach((request) => {
    if (error) {
      request.reject(error);
    } else if (token) {
      request.resolve(token);
    }
  });
}

// ---- Client Setup --------------------------------------------------------

export const api: AxiosInstance = create({
  baseURL: `${API_BASE}/api`,
  // withCredentials: true, // Enables cross-origin cookie storage compatibility if needed//not needed for bearer-token auth, and RN can't send credentials like a browser does
  timeout: 10000,        // Drops stalling tasks after 10s to conserve mobile data/battery
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Request Interceptor
 * Injects the localized runtime JSON Web Token automatically into outgoing network requests.
 */
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = authSession.getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

/**
 * Response Interceptor
 * Dynamically intercepts '401 Unauthorized' failures, kicks off transparent token rotation,
 * stalls parallel app data fetches, and silently retries them once fresh tokens resolve.
 */
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {


    console.log("API ERROR", {
      message: error?.message,
      code: error?.code,
      status: error?.response?.status,
      url: error?.config?.url,
      method: error?.config?.method,
    });


    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    // Safety checks: Break if config or server status context went completely missing
    if (!originalRequest || !error.response) {
      return Promise.reject(error);
    }

    // Guard A: Break out if the refresh attempt itself is bouncing back with a 401
    if (isRefreshCall(originalRequest)) {
      return Promise.reject(error);
    }

    // Guard B: Bypasses the interceptor if a login/signup fails.
    // Prevents authentic credentials from generating an accidental automatic logout cascade!
    if (isLoginCall(originalRequest)) {
      return Promise.reject(error);
    }

    // Guard C: Only touch 401s, and stop instantly if this request has already been retried once
    if (error.response.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    // Flag the request configuration tracking reference to protect against infinity loops
    originalRequest._retry = true;

    // SCENARIO 1: Token rotation is currently underway on another request thread.
    // Put this execution flow to sleep inside a promise block until the token returns.
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        pendingRequests.push({ resolve, reject });
      }).then(async (freshToken) => {
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${freshToken}`;
        }
        return api(originalRequest); // Re-fire the data request seamlessly
      });
    }

    // This won't queue those requests for retry-after-refresh (they'll just fail),
    //  but it stops your client from hammering the refresh endpoint — which is the actual cause of the 403.
    const now = Date.now();
    if (now - lastRefreshAttempt < REFRESH_COOLDOWN_MS) {
      return Promise.reject(error);
    }

    // SCENARIO 2: Primary intercepting thread. Lock the gates and trigger the backend refresh.
    isRefreshing = true;
    // FIX: this was previously read but never written, so the cooldown check above could
    // never trigger. Stamping it here (before the network call) ensures any 401 that arrives
    // while this refresh is in flight, or right after it fails, respects the cooldown window.
    lastRefreshAttempt = now;

    try {
      // Fast cancel if user pushed the manual logout command mid-flight
      if (isLoggingOut) {
        throw new Error("User is logging out");
      }

      const storedTokens = await secureStorage.getTokens();
      if (!storedTokens?.refreshToken) {
        throw new Error("No refresh token available in secure memory store.");
      }

      // Hit refresh endpoint directly. (Do not use interceptors on this specific call)
      const { data } = await api.post<RefreshResponseBody>(REFRESH_URL, {
        refreshToken: storedTokens.refreshToken,
      });

      if (!data?.token || !data?.refreshToken) {
        throw new Error("Invalid format received during refresh serialization parsing.");
      }

      // Create parameters using standard safe fallback expirations
      const newTokens = {
        accessToken: data.token,
        refreshToken: data.refreshToken,
        accessTokenExpiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
        refreshTokenExpiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
      };

      // Push updates outward into Zustand and the active local session structures
      if (!isLoggingOut && updateTokensCb) {
        await updateTokensCb(newTokens);
      }
      if (!isLoggingOut) {
        await authSession.setToken(newTokens.accessToken);
      }

      // Re-assign the authorization header tracking reference for this specific retrying loop
      if (originalRequest.headers) {
        originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`;
      }

      // Wake up and execute all stalled queries holding inside the wait-list array
      if (!isLoggingOut) {
        lastRefreshAttempt = 0; // Reset cooldown after successful rotation
        flushQueue(null, newTokens.accessToken);
      }

      return api(originalRequest); // Transparently fulfill initial user request data
    } catch (refreshError) {
      lastRefreshAttempt = Date.now(); // Stamp cooldown on failure to prevent hammering
      // Tear down the backlog of queries if the refresh key is dead/revoked on the DB layer
      flushQueue(refreshError);

      //  CHECK CURRENT STATUS 
      const status = isAxiosError(refreshError) ? refreshError.response?.status : undefined;
      const isNetworkFailure =
        isAxiosError(refreshError) &&
        (!refreshError.response || refreshError.code === "ECONNABORTED");

      const isRateLimited = status === 429 || status === 403;

      // Wipe application authentication state entirely if it was a real auth failure (not an offline glitch)
      //  Treat rate-limit statuses as retryable/transient, not as "wipe the session":
      // Only actually log out on 401/other real auth-rejection codes — check what your backend returns for 
      // "refresh token invalid" specifically, and only logout on that
      if (!isNetworkFailure && !isRateLimited) {
        if (!isLoggingOut && logoutCb) {
          isLoggingOut = true;
          try {
            await logoutCb();
          } finally {
            isLoggingOut = false;
          }
        }
      }

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false; // Relinquish tracking block lock
    }
  }
);