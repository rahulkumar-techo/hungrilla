// features/auth/hooks/useAuthForm.ts
import { useCallback, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type UseFormReturn } from 'react-hook-form';
import {
  loginDefaultValues,
  loginSchema,
  type LoginFormValues,
} from '../validation/login.schema';
import {
  registerDefaultValues,
  registerSchema,
  type RegisterFormValues,
} from '../validation/register.schema';
import type { AuthFormValues, AuthMode, AuthSubmitResult } from '../types';

/**
 * Simulated network call. Replace with real API integration.
 * Kept isolated here so components never talk to the network directly.
 */
async function submitAuthRequest<M extends AuthMode>(
  mode: M,
  values: AuthFormValues<M>
): Promise<AuthSubmitResult> {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  // eslint-disable-next-line no-console
  console.log(`[auth] ${mode} submit`, values);
  return { success: true };
}

interface UseAuthFormReturn<M extends AuthMode> {
  form: UseFormReturn<AuthFormValues<M>>;
  isSubmitting: boolean;
  submitError: string | null;
  onSubmit: () => void;
}

export function useAuthForm<M extends AuthMode>(
  mode: M,
  options?: { onSuccess?: () => void }
): UseAuthFormReturn<M> {
  const { onSuccess } = options ?? {};
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isLogin = mode === 'login';

  const schema = isLogin ? loginSchema : registerSchema;
  const defaults = isLogin ? loginDefaultValues : registerDefaultValues;

  const form = useForm<LoginFormValues | RegisterFormValues>({
    resolver: zodResolver(schema) as never,
    defaultValues: defaults as LoginFormValues | RegisterFormValues,
    mode: 'onBlur',
  }) as unknown as UseFormReturn<AuthFormValues<M>>;

  const onSubmit = useCallback(() => {
    setSubmitError(null);

    form.handleSubmit(async (values) => {
      setIsSubmitting(true);
      try {
        const result = await submitAuthRequest(mode, values as unknown as AuthFormValues<M>);
        if (!result.success) {
          setSubmitError(result.message ?? 'Something went wrong. Please try again.');
        } else {
          onSuccess?.();
        }
      } catch (error) {
        setSubmitError('Unable to connect. Please check your network.');
      } finally {
        setIsSubmitting(false);
      }
    })();
  }, [form, mode, onSuccess]);

  return { form, isSubmitting, submitError, onSubmit };
}

export type { LoginFormValues, RegisterFormValues };