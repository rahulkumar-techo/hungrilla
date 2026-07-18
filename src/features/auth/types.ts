// features/auth/types.ts
import type { IoniconsIconName } from '@react-native-vector-icons/ionicons';
import type { LoginFormValues } from './validation/login.schema';
import type { RegisterFormValues } from './validation/register.schema';

export type AuthMode = 'login' | 'register';

export type IoniconName = IoniconsIconName;

export type AuthFormValues<M extends AuthMode> = M extends 'login'
  ? LoginFormValues
  : RegisterFormValues;

export type SocialProviderId = 'google' | 'apple' | 'facebook';

export interface SocialProvider {
  id: SocialProviderId;
  label: string;
  icon: IoniconName;
}

export interface AuthFormProps {
  mode: AuthMode;
  onForgotPassword: () => void;
  onSubmit: (values: any) => void;
  isSubmitting?: boolean;
  submitError?: string | null;
}

export interface SocialAuthProps {
  onProviderPress: (provider: SocialProviderId) => void;
}

export interface AuthSubmitResult {
  success: boolean;
  message?: string;
}
