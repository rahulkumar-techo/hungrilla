import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { theme } from "../../themes";

type Variant =
  | "primary"
  | "secondary"
  | "outline"
  | "text"
  | "danger";

type Size = "sm" | "md" | "lg";

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

const variants = {
  primary: {
    backgroundColor: theme.colors.primary[500],
    borderColor: theme.colors.primary[500],
    textColor: "#fff",
  },
  secondary: {
    backgroundColor: theme.colors.secondary[500],
    borderColor: theme.colors.secondary[500],
    textColor: "#fff",
  },
  outline: {
    backgroundColor: theme.colors.surface.primary,
    borderColor: theme.colors.border.light,
    textColor: theme.colors.text.primary,
  },
  text: {
    backgroundColor: "transparent",
    borderColor: "transparent",
    textColor: theme.colors.primary[500],
  },
  danger: {
    backgroundColor: theme.colors.danger[500],
    borderColor: theme.colors.danger[500],
    textColor: "#fff",
  },
};

const sizes = {
  sm: {
    height: 42,
    paddingHorizontal: 18,
    fontSize: 15,
  },
  md: {
    height: 48,
    paddingHorizontal: 24,
    fontSize: 17,
  },
  lg: {
    height: 56,
    paddingHorizontal: 30,
    fontSize: 18,
  },
};

export function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  disabled,
  loading,
  style: styleProp,
}: ButtonProps) {
  const style = variants[variant];
  const s = sizes[size];

  return (
    <Pressable
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        styles.button,
        {
          height: s.height,
          paddingHorizontal: s.paddingHorizontal,
          backgroundColor: disabled ? theme.colors.surface.secondary : style.backgroundColor,
          borderColor: disabled ? theme.colors.surface.secondary : style.borderColor,
        },
        styleProp,
      ]}
    >
      {loading ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator color={style.textColor} />
          <Text
            style={[
              styles.text,
              styles.loadingText,
              {
                color: disabled ? theme.colors.text.disabled : style.textColor,
                fontSize: s.fontSize,
              },
            ]}
          >
            {title}
          </Text>
        </View>
      ) : (
        <Text
          style={[
            styles.text,
            {
              color: disabled ? theme.colors.text.disabled : style.textColor,
              fontSize: s.fontSize,
            },
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    fontWeight: "700",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[2],
  },
  loadingText: {
    fontWeight: "700",
  },
});
