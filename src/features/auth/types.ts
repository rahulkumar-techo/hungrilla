// features/auth/types.ts
import type { IoniconsIconName } from '@react-native-vector-icons/ionicons';
import type { LoginFormValues } from './validation/login.schema';
import type { RegisterFormValues } from './validation/register.schema';

export type AuthMode = 'login' | 'register';

export type IoniconName = IoniconsIconName;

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