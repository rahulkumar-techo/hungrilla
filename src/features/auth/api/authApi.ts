import { api } from "@/apis/client";

// ============================================================================
//  TYPE DEFINITIONS & INTERFACES - AUTHENTICATION & SECURITY
// ============================================================================

export interface CurrentLocation {
  lat: number;
  lng: number;
  updatedAt: string; // ISO 8601 Date String
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: number;
  refreshTokenExpiresAt: number;
}

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  role: string;
  phone: string;
  email?: string;
  currentLocation?: CurrentLocation;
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
  email?: string;
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface RefreshResponse {
  token: string;
  refreshToken: string;
}

export interface MeResponse {
  success?: boolean;
  user: AuthUser;
}

export interface PasswordResetRequestPayload {
  phoneOrEmail: string;
  type?: "email" | "phone";
}

export interface PasswordResetRequestResponse {
  success: boolean;
  message: string;
  otpSentTo?: string;
  expiresInSeconds?: number;
}

export interface PasswordResetPayload {
  phoneOrEmail: string;
  otp: string;
  newPassword: string;
}

export interface PasswordResetResponse {
  success: boolean;
  message: string;
}

// ============================================================================
//  AUTH API IMPLEMENTATION
// ============================================================================

export const authApi = {
  /**
   * @route   POST /api/auth/login
   * @desc    Authenticate user with credentials and return JWT session tokens
   * @access  Public
   */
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

  /**
   * @route   POST /api/auth/signup
   * @desc    Register a new customer account
   * @access  Public
   */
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

  /**
   * @route   POST /api/auth/refresh
   * @desc    Rotate expired access token using valid refresh token
   * @access  Public
   */
  refresh: async (payload: RefreshRequest): Promise<RefreshResponse> => {
    const { data } = await api.post<RefreshResponse>("/auth/refresh", payload);
    return data;
  },

  /**
   * @route   GET /api/auth/me
   * @desc    Fetch active user profile details
   * @access  Private (Authenticated User)
   */
  me: async (): Promise<MeResponse> => {
    const { data } = await api.get<MeResponse>("/auth/me");
    return data;
  },

  /**
   * @route   POST /api/auth/logout
   * @desc    Revoke refresh token and end session
   * @access  Private (Authenticated User)
   */
  logout: async (): Promise<void> => {
    const { data } = await api.post("/auth/logout");
    return data;
  },

  /**
   * @route   POST /api/auth/password/reset-request
   * @desc    Initiate password reset workflow and dispatch verification OTP
   * @access  Public
   */
  requestPasswordReset: async (
    payload: PasswordResetRequestPayload
  ): Promise<PasswordResetRequestResponse> => {
    const { data } = await api.post<PasswordResetRequestResponse>(
      "/auth/password/reset-request",
      payload
    );
    return data;
  },

  /**
   * @route   POST /api/auth/password/reset
   * @desc    Verify OTP and update user account password
   * @access  Public
   */
  resetPassword: async (
    payload: PasswordResetPayload
  ): Promise<PasswordResetResponse> => {
    const { data } = await api.post<PasswordResetResponse>(
      "/auth/password/reset",
      payload
    );
    return data;
  },
};
