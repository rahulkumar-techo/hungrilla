import { useMutation, useQuery } from "@tanstack/react-query";
import { authApi } from "../api/authApi";
import { useUserStore, type UserRole } from "@/store/user.store";
import type { LoginFormValues } from "../validation/login.schema";
import type { RegisterFormValues } from "../validation/register.schema";

export const useLogin = () => {
  const login = useUserStore((state) => state.login);

  return useMutation({
    mutationFn: (values: LoginFormValues) => authApi.login(values),
    onSuccess: async (data) => {
      const profile = {
        id: data.user.id,
        username: data.user.username,
        name: data.user.name || "",
        phone: data.user.phone || "",
        role: (data.user.role as UserRole) || "USER",
        currentLocation: null,
      };
      await login(data.tokens, profile);
    },
    onError(error, variables, onMutateResult, context) {
      console.log(error,variables,onMutateResult,context)
    },
  });
};

export const useRegister = () => {
  const login = useUserStore((state) => state.login);

  return useMutation({
    mutationFn: (values: RegisterFormValues) => authApi.register(values),
    onSuccess: async (data) => {
      const profile = {
        id: data.user.id,
        username: data.user.username,
        name: data.user.name || "",
        phone: data.user.phone || "",
        role: (data.user.role as UserRole) || "USER",
        currentLocation: null,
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
