import { api } from "@/apis/client";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: number;
  refreshTokenExpiresAt: number;
}

export interface CurrentLocation {
  lat: number;
  lng: number;
  updatedAt?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  role: string;
  phone: string;
  currentLocation: CurrentLocation | null;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  username: string;
  phone: string;
  password: string;
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface RefreshResponse {
  token: string;
  refreshToken: string;
}

export interface MeResponse {
  user: AuthUser;
}

export const authApi = {
  login: async (payload: LoginRequest): Promise<{ user: AuthUser; tokens: AuthTokens }> => {
    const { data } = await api.post<{ user: AuthUser; token: string; refreshToken: string }>(
      "/auth/login",
      payload
    );

    const tokens = {
      accessToken: data.token,
      refreshToken: data.refreshToken,
      accessTokenExpiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
      refreshTokenExpiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
    };

    return {
      user: data.user,
      tokens,
    };
  },

  register: async (payload: RegisterRequest): Promise<{ user: AuthUser; tokens: AuthTokens }> => {
    const { data } = await api.post<{ user: AuthUser; token: string; refreshToken: string }>(
      "/auth/signup",
      payload
    );

    const tokens = {
      accessToken: data.token,
      refreshToken: data.refreshToken,
      accessTokenExpiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
      refreshTokenExpiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
    };

    return {
      user: data.user,
      tokens,
    };
  },

  refresh: async (payload: RefreshRequest): Promise<RefreshResponse> => {
    const { data } = await api.post<RefreshResponse>("/auth/refresh", payload);
    return data;
  },

  me: async (): Promise<MeResponse> => {
    const { data } = await api.get<MeResponse>("/auth/me");
    console.log("ME=============",JSON.stringify(data,null,2))
    return data;
  },
  logout: async (): Promise<void> => {
    const { data } = await api.post("/auth/logout");
    return data;
  },
};
