// features/auth/types.ts
import type { Ionicons } from '@expo/vector-icons';
import type { LoginFormValues } from './validation/login.schema';
import type { RegisterFormValues } from './validation/register.schema';

export type AuthMode = 'login' | 'register';

export type IoniconName = keyof typeof Ionicons.glyphMap;

/** Resolves the correct form-value shape for a given AuthMode. */
export type AuthFormValues<M extends AuthMode> = M extends 'login'
  ? LoginFormValues
  : RegisterFormValues;

export type SocialProviderId = 'google' | 'apple' | 'facebook';

export interface SocialProvider {
  id: SocialProviderId;
  label: string;
  icon: IoniconName;
}

export interface AuthHeaderProps {
  mode: AuthMode;
}

export interface AuthFormProps {
  mode: AuthMode;
  onForgotPassword: () => void;
  onSuccess?: () => void;
}

export interface SocialAuthProps {
  onProviderPress: (provider: SocialProviderId) => void;
}

export interface AuthFooterProps {
  mode: AuthMode;
  onToggle: () => void;
}

export interface AuthSubmitResult {
  success: boolean;
  message?: string;
}