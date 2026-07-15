// src/features/payment/components/TextField.tsx
import { forwardRef, useState } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";

import { theme } from "@/themes";

interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: string;
}

const TextField = forwardRef<TextInput, TextFieldProps>(
  ({ label, error, leftIcon, style, ...props }, ref) => {
    const [focused, setFocused] = useState(false);

    return (
      <View style={styles.wrapper}>
        {label && <Text style={styles.label}>{label}</Text>}

        <View
          style={[
            styles.container,
            focused && styles.focused,
            error && styles.errorBorder,
          ]}
        >
          {leftIcon && (
            <Ionicons
              name={leftIcon as never}
              size={18}
              color={theme.colors.text.secondary}
              style={styles.icon}
            />
          )}

          <TextInput
            ref={ref}
            placeholderTextColor={theme.colors.text.tertiary}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={styles.input}
            {...props}
          />
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>
    );
  }
);

TextField.displayName = "TextField";

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: theme.spacing[4],
  },
  label: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[2],
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    height: theme.input.height,
    borderRadius: theme.input.radius,
    backgroundColor: theme.colors.surface.primary,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    paddingHorizontal: theme.spacing[4],
  },
  focused: {
    borderColor: theme.colors.border.focus,
  },
  errorBorder: {
    borderColor: theme.colors.danger[500],
  },
  icon: {
    marginRight: theme.spacing[2],
  },
  input: {
    flex: 1,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },
  errorText: {
    marginTop: theme.spacing[1],
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.xs,
    color: theme.colors.danger[600],
  },
});

export default TextField;
