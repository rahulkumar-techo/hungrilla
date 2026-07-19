import { forwardRef, useState } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";

import { theme } from "@/themes";

type TextFieldProps = TextInputProps & {
  label?: string;
  error?: string;
  leftIcon?: string;
  rightIcon?: string;
  containerStyle?: StyleProp<ViewStyle>;
  multilineHeight?: number;
};

const TextField = forwardRef<TextInput, TextFieldProps>(
  (
    {
      label,
      error,
      leftIcon,
      rightIcon,
      containerStyle,
      multiline,
      multilineHeight = 120,
      style,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) => {
    const [focused, setFocused] = useState(false);

    const handleFocus: TextInputProps["onFocus"] = (e) => {
      setFocused(true);
      onFocus?.(e);
    };

    const handleBlur: TextInputProps["onBlur"] = (e) => {
      setFocused(false);
      onBlur?.(e);
    };

    return (
      <View style={styles.wrapper}>
        {!!label && <Text style={styles.label}>{label}</Text>}

        <View
          style={[
            styles.container,
            multiline && {
              minHeight: multilineHeight,
              alignItems: "flex-start",
              height: "auto", // Overrides default container restrictions
            },
            focused && styles.focused,
            !!error && styles.errorBorder,
            containerStyle,
          ]}
        >
          {!!leftIcon && (
            <Ionicons
              name={leftIcon as never}
              size={18}
              color={theme.colors.text.secondary}
              style={[
                styles.icon,
                multiline && { marginTop: theme.spacing[3] },
              ]}
            />
          )}

          <TextInput
            ref={ref}
            {...props}
            multiline={multiline}
            placeholderTextColor={theme.colors.text.tertiary}
            textAlignVertical={multiline ? "top" : "center"}
            onFocus={handleFocus}
            onBlur={handleBlur}
            style={[
              styles.input,
              multiline && {
                minHeight: multilineHeight - theme.spacing[2], // Allows flexible text space inside
                alignSelf: "stretch", // Forces layout expansion vertically
                paddingTop: theme.spacing[3],
                paddingBottom: theme.spacing[3],
              },
              style,
            ]}
          />

          {!!rightIcon && (
            <Ionicons
              name={rightIcon as never}
              size={18}
              color={theme.colors.text.secondary}
              style={[
                multiline && { marginTop: theme.spacing[3] },
              ]}
            />
          )}
        </View>

        {!!error && <Text style={styles.errorText}>{error}</Text>}
      </View>
    );
  }
);

TextField.displayName = "TextField";

export default TextField;

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: theme.spacing[4],
  },

  label: {
    marginBottom: theme.spacing[2],
    color: theme.colors.text.primary,
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.medium,
  },

  container: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: theme.input.height,
    borderWidth: 1,
    borderRadius: theme.input.radius,
    borderColor: theme.colors.border.light,
    backgroundColor: theme.colors.surface.primary,
    paddingHorizontal: theme.spacing[4],
  },

  focused: {
    borderColor: theme.colors.primary[500],
  },

  errorBorder: {
    borderColor: theme.colors.danger[500],
  },

  icon: {
    marginRight: theme.spacing[2],
  },

   input: {
    flex: 1,
    width: "100%",        // Forces the internal text engine to calculate a bounded width
    flexShrink: 1,       // Prevents the row layout from ignoring boundaries and expanding off-screen
    color: theme.colors.text.primary,
    fontSize: theme.typography.size.base,
    fontFamily: theme.typography.family.regular,
    paddingVertical: 0,
  },


  errorText: {
    marginTop: theme.spacing[1],
    color: theme.colors.danger[600],
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.regular,
  },
});
