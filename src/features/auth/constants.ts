// features/auth/constants.ts
import type { AuthMode, SocialProvider } from './types';

export const ROUTES = {
  FORGOT_PASSWORD: '/(auth)/fo',
  HOME: '/(tabs)/home',
} as const;

export const AUTH_COPY: Record<
  AuthMode,
  { heading: string; subheading: string; submitLabel: string; toggleLabel: string; togglePrompt: string }
> = {
  login: {
    heading: 'Welcome Back',
    subheading: 'Sign in to continue',
    submitLabel: 'Sign In',
    togglePrompt: "Don't have an account?",
    toggleLabel: 'Sign Up',
  },
  register: {
    heading: 'Create Account',
    subheading: 'Start your food journey',
    submitLabel: 'Create Account',
    togglePrompt: 'Already have an account?',
    toggleLabel: 'Sign In',
  },
};

export const SOCIAL_PROVIDERS: SocialProvider[] = [
  { id: 'google', label: 'Google', icon: 'logo-google' },
  { id: 'apple', label: 'Apple', icon: 'logo-apple' },
  { id: 'facebook', label: 'Facebook', icon: 'logo-facebook' },
];

export const AUTH_STRINGS = {
  orContinueWith: 'or continue with',
  forgotPassword: 'Forgot Password?',
  emailLabel: 'Email',
  emailPlaceholder: 'you@example.com',
  passwordLabel: 'Password',
  passwordPlaceholder: 'Enter your password',
  confirmPasswordLabel: 'Confirm Password',
  confirmPasswordPlaceholder: 'Re-enter your password',
  fullNameLabel: 'Full Name',
  fullNamePlaceholder: 'John Doe',
  phoneLabel: 'Phone Number',
  phonePlaceholder: '+1 234 567 8900',
  forgotPasswordHeading: 'Reset Password',
  forgotPasswordSubheading:
    "Enter the email associated with your account and we'll send you a link to reset your password.",
  forgotPasswordSubmit: 'Send Reset Link',
  forgotPasswordSuccess: "If an account exists for that email, we've sent a reset link.",
} as const;