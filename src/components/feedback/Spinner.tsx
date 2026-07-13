import {
  ActivityIndicator,
  StyleSheet,
  View,
  ViewProps,
} from "react-native";

import { theme } from "@/themes";

interface SpinnerProps extends ViewProps {
  size?: "small" | "large";
  color?: string;
  fullScreen?: boolean;
}

export default function Spinner({
  size = "large",
  color = theme.colors.primary[500],
  fullScreen = false,
  style,
  ...props
}: SpinnerProps) {
  return (
    <View
      style={[
        styles.container,
        fullScreen && styles.fullScreen,
        style,
      ]}
      {...props}
    >
      <ActivityIndicator
        size={size}
        color={color}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },

  fullScreen: {
    flex: 1,
  },
});