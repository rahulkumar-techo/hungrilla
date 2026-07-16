// features/auth/components/AuthForm.tsx
import React, { useCallback } from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Controller, type Control } from 'react-hook-form';
import Animated, { FadeIn, FadeOut, Layout } from 'react-native-reanimated';
import { theme } from '@/themes';
import { Input } from './Input';
import { PasswordField } from './PasswordField';
import { useAuthForm } from '../hooks/useAuthForm';
import { AUTH_COPY, AUTH_STRINGS } from '../constants';
import type { AuthFormProps } from '../types';
import type { LoginFormValues } from '../validation/login.schema';
import type { RegisterFormValues } from '../validation/register.schema';
import { useUserStore } from '@/store/user.store';

/**
 * At any given moment the active schema matches a single mode, but the
 * component renders a superset of fields across a mode switch. Casting to
 * the merged shape keeps `Controller`'s `name` prop strictly typed against
 * a real field-path union instead of resorting to `any`.
 */
type MergedFormValues = LoginFormValues & RegisterFormValues;

const { colors, spacing, radius, typography, shadow } = theme;

function AuthFormBase({ mode, onForgotPassword, onSuccess }: AuthFormProps) {
    const { form, isSubmitting, submitError, onSubmit } = useAuthForm(mode, { onSuccess });
    const { formState } = form;
    const control = form.control as unknown as Control<MergedFormValues>;
    const errors = formState.errors as Partial<
        Record<keyof MergedFormValues, { message?: string }>
    >;
    const isRegister = mode === 'register';
    const copy = AUTH_COPY[mode];

    const updateProfile = useUserStore((state) => state.updateProfile);

    const handleSubmitPress = useCallback(() => {
        if (mode === "register") {
            const values = form.getValues() as RegisterFormValues;

            console.log("Before update:", useUserStore.getState().profile);

            updateProfile({
                fullName: values.fullName,
                email: values.email,
                phone: values.phone,
            });

            // console.log("After update:", useUserStore.getState().profile);
        }

        onSubmit();
    }, [mode, form, onSubmit, updateProfile]);

    return (
        <View style={styles.container}>
            {isRegister && (
                <Animated.View entering={FadeIn} exiting={FadeOut} layout={Layout}>
                    <Controller
                        control={control}
                        name="fullName"
                        render={({ field: { value, onChange, onBlur } }) => (
                            <Input
                                label={AUTH_STRINGS.fullNameLabel}
                                placeholder={AUTH_STRINGS.fullNamePlaceholder}
                                autoCapitalize="words"
                                value={value}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                error={errors.fullName?.message}
                                leftIcon="person-outline"
                            />
                        )}
                    />
                </Animated.View>
            )}

            <Controller
                control={control}
                name="email"
                render={({ field: { value, onChange, onBlur } }) => (
                    <Input
                        label={AUTH_STRINGS.emailLabel}
                        placeholder={AUTH_STRINGS.emailPlaceholder}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        error={errors.email?.message}
                        leftIcon="mail-outline"
                    />
                )}
            />

            {isRegister && (
                <Animated.View entering={FadeIn} exiting={FadeOut} layout={Layout}>
                    <Controller
                        control={control}
                        name="phone"
                        render={({ field: { value, onChange, onBlur } }) => (
                            <Input
                                label={AUTH_STRINGS.phoneLabel}
                                placeholder={AUTH_STRINGS.phonePlaceholder}
                                keyboardType="phone-pad"
                                value={value}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                error={errors.phone?.message}
                                leftIcon="call-outline"
                            />
                        )}
                    />
                </Animated.View>
            )}

            <Controller
                control={control}
                name="password"
                render={({ field: { value, onChange, onBlur } }) => (
                    <PasswordField
                        label={AUTH_STRINGS.passwordLabel}
                        placeholder={AUTH_STRINGS.passwordPlaceholder}
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        error={errors.password?.message}
                        leftIcon="lock-closed-outline"
                    />
                )}
            />

            {isRegister && (
                <Animated.View entering={FadeIn} exiting={FadeOut} layout={Layout}>
                    <Controller
                        control={control}
                        name="confirmPassword"
                        render={({ field: { value, onChange, onBlur } }) => (
                            <PasswordField
                                label={AUTH_STRINGS.confirmPasswordLabel}
                                placeholder={AUTH_STRINGS.confirmPasswordPlaceholder}
                                value={value}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                error={errors.confirmPassword?.message}
                                leftIcon="lock-closed-outline"
                            />
                        )}
                    />
                </Animated.View>
            )}

            {!isRegister && (
                <Pressable
                    onPress={onForgotPassword}
                    hitSlop={8}
                    style={styles.forgotPasswordButton}
                    accessibilityRole="button"
                >
                    <Text style={styles.forgotPasswordText}>{AUTH_STRINGS.forgotPassword}</Text>
                </Pressable>
            )}

            {submitError && (
                <Animated.View entering={FadeIn} exiting={FadeOut}>
                    <Text style={styles.submitError}>{submitError}</Text>
                </Animated.View>
            )}

            <Pressable
                style={({ pressed }) => [
                    styles.submitButton,
                    pressed && styles.submitButtonPressed,
                    isSubmitting && styles.submitButtonDisabled,
                ]}
                onPress={handleSubmitPress}
                disabled={isSubmitting}
                accessibilityRole="button"
                accessibilityState={{ disabled: isSubmitting }}
            >
                {isSubmitting ? (
                    <ActivityIndicator color={colors.text.inverse} />
                ) : (
                    <Text style={styles.submitText}>{copy.submitLabel}</Text>
                )}
            </Pressable>
        </View>
    );
}

export const AuthForm = React.memo(AuthFormBase);
AuthForm.displayName = 'AuthForm';

const styles = StyleSheet.create({
    container: {
        width: '100%',
    },
    forgotPasswordButton: {
        alignSelf: 'flex-end',
        marginBottom: spacing[6],
    },
    forgotPasswordText: {
        fontFamily: typography.family.medium,
        fontSize: typography.size.sm,
        color: colors.text.link,
    },
    submitError: {
        fontFamily: typography.family.regular,
        fontSize: typography.size.sm,
        color: colors.danger[500],
        textAlign: 'center',
        marginBottom: spacing[4],
    },
    submitButton: {
        height: theme.button.height.lg,
        borderRadius: theme.button.radius,
        backgroundColor: colors.primary[500],
        justifyContent: 'center',
        alignItems: 'center',
        ...shadow.sm,
    },
    submitButtonPressed: {
        backgroundColor: colors.primary[600],
    },
    submitButtonDisabled: {
        opacity: theme.opacity.disabled,
    },
    submitText: {
        fontFamily: typography.family.semiBold,
        fontSize: typography.size.base,
        color: colors.text.inverse,
    },
});