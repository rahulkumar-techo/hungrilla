import { useAddressStore } from "@/store/address.store";
import { useOrder } from "@/store/order.store";
import { useUserStore, type UserRole } from "@/store/user.store";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  authApi,
  PasswordResetPayload,
  PasswordResetRequestPayload,
} from "../api/authApi";
import type { LoginFormValues } from "../validation/login.schema";
import type { RegisterFormValues } from "../validation/register.schema";

export const useLogin = () => {
  const login = useUserStore((state) => state.login);

  return useMutation({
    mutationFn: async (values: LoginFormValues) => {
      const data = await authApi.login(values);
      const role = data.user.role?.toLowerCase();
      if (role !== "customer") {
        throw new Error(
          "Access denied: This is a partner/delivery account. Please use the Hungrilla Delivery app."
        );
      }
      return data;
    },
    onSuccess: async (data) => {
      const profile = {
        id: data.user.id,
        username: data.user.username,
        name: data.user.name || "",
        phone: data.user.phone || "",
        role: "customer" as UserRole,
      };
      await login(data.tokens, profile);
    },
    onError() {},
  });
};

export const useRegister = () => {
  const login = useUserStore((state) => state.login);

  return useMutation({
    mutationFn: async (values: RegisterFormValues) => {
      const data = await authApi.register(values);
      const role = data.user.role?.toLowerCase();
      if (role && role !== "customer") {
        throw new Error(
          "Access denied: Only customer accounts can be registered in this app."
        );
      }
      return data;
    },
    onSuccess: async (data) => {
      const profile = {
        id: data.user.id,
        username: data.user.username,
        name: data.user.name || "",
        phone: data.user.phone || "",
        role: "customer" as UserRole,
      };
      await login(data.tokens, profile);
    },
  });
};

export const useRefresh = () => {
  const updateTokens = useUserStore((state) => state.updateTokens);

  return useMutation({
    mutationFn: (payload: { refreshToken: string }) => authApi.refresh(payload),
    onSuccess: async (data) => {
      const tokens = {
        accessToken: data.token,
        refreshToken: data.refreshToken,
        accessTokenExpiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
        refreshTokenExpiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
      };
      await updateTokens(tokens);
    },
  });
};

export const useMe = () => {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => authApi.me(),
  });
};

export const useLogout = () => {
  const logout = useUserStore((state) => state.logout);
  const setSelectedAddress = useAddressStore((add) => add.setSelectedAddress);
  const clearOrders = useOrder((o) => o.clearOrders);

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: async () => {
      setSelectedAddress(null);
      clearOrders();
      await logout();
    },
  });
};

/**
 * Hook to request password reset OTP
 */
export const useRequestPasswordReset = () => {
  return useMutation({
    mutationFn: (payload: PasswordResetRequestPayload) =>
      authApi.requestPasswordReset(payload),
  });
};

/**
 * Hook to verify OTP and reset password
 */
export const useResetPassword = () => {
  return useMutation({
    mutationFn: (payload: PasswordResetPayload) => authApi.resetPassword(payload),
  });
};
