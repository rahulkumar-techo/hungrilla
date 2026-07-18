import axios, { type AxiosInstance, type InternalAxiosRequestConfig, type AxiosResponse } from "axios";

const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:5000";

export const api: AxiosInstance = axios.create({
  baseURL: `${API_BASE}/api`,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

let isRefreshing = false;
let pendingRequests: { resolve: (value?: any) => void; reject: (reason?: any) => void }[] = [];

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const { useUserStore } = await import("@/store/user.store");
    const token = useUserStore.getState().accessToken;

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (!isRefreshing) {
      isRefreshing = true;

      try {
        const { secureStorage } = await import("@/lib/secureStorage");
        const storedTokens = await secureStorage.getTokens();

        if (!storedTokens?.refreshToken) {
          throw new Error("No refresh token");
        }

        const { data } = await api.post("/auth/refresh", {
          refreshToken: storedTokens.refreshToken,
        });

        const newTokens = {
          accessToken: data.data.token,
          refreshToken: data.data.refreshToken,
          accessTokenExpiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
          refreshTokenExpiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
        };

        await secureStorage.setTokens(newTokens);

        const { useUserStore } = await import("@/store/user.store");
        useUserStore.getState().updateTokens(newTokens);

        pendingRequests.forEach((request) => request.resolve());
        pendingRequests = [];
      } catch {
        pendingRequests.forEach((request) => request.reject());
        pendingRequests = [];

        const { useUserStore } = await import("@/store/user.store");
        useUserStore.getState().logout();
      } finally {
        isRefreshing = false;
      }
    }

    return new Promise((resolve, reject) => {
      pendingRequests.push({ resolve, reject });
    }).then(() => api(originalRequest));
  }
);
